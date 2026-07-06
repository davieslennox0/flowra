import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { preparePayment } from "@/lib/privacy";
import { recordTransaction } from "@/lib/transactions";
import { useTransactionsStore } from "@/store/transactions";
import { useAuthStore } from "@/store/auth";

export default function ConfirmSend() {
  const params = useLocalSearchParams<{
    handle: string;
    address: string;
    amount: string;
    note: string;
    encrypted: string;
  }>();
  const addTransaction = useTransactionsStore((s) => s.addTransaction);
  const { handle: myHandle, walletAddress: myAddress } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const amount = parseFloat(params.amount || "0");
  const isEncrypted = params.encrypted === "1";

  async function confirm() {
    setLoading(true);
    try {
      const prepared = await preparePayment(params.note || "", isEncrypted);

      // On-chain send via PaymentRouter.send(toHandle, amount, blobId, note,
      // encrypted) — see contracts/PaymentRouter.sol. Needs a signer for the
      // user's Circle wallet (lib/circle.ts), not yet wired up, so we record
      // the transaction via the backend (and locally) to keep the flow
      // demoable end to end, including across the merchant's QR poll.
      addTransaction({
        id: `${Date.now()}`,
        direction: "out",
        amount,
        counterparty: params.handle,
        note: prepared.note,
        encrypted: prepared.encrypted,
        blobId: prepared.blobId,
        timestamp: Date.now(),
      });

      if (myAddress) {
        await recordTransaction({
          senderAddress: myAddress,
          recipientAddress: params.address,
          senderHandle: myHandle || "",
          recipientHandle: params.handle,
          amount,
          note: prepared.note,
          encrypted: prepared.encrypted,
          blobId: prepared.blobId,
        }).catch(() => {});
      }

      router.replace({
        pathname: "/tx-success",
        params: { handle: params.handle, amount: params.amount },
      });
    } catch (err) {
      Alert.alert("Couldn't send", err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1 bg-navy">
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
        <View className="flex-row items-center mb-10 gap-4">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
          </Pressable>
          <Text className="text-offwhite text-xl font-bold">Confirm</Text>
        </View>

        <View className="items-center mb-10">
          <Text className="text-offwhite/50 mb-1">Sending to</Text>
          <Text className="text-offwhite text-2xl font-semibold">@{params.handle}</Text>
          <Text className="text-offwhite text-5xl font-mono font-bold mt-6">${amount.toFixed(2)}</Text>
        </View>

        {params.note ? (
          <View className="bg-white/5 border border-white/10 rounded-card px-4 py-4 mb-10">
            <View className="flex-row items-center gap-2 mb-1">
              <Text className="text-offwhite/60 text-sm">Note</Text>
              {isEncrypted && <PrivacyBadge />}
            </View>
            <Text className="text-offwhite">{params.note}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={confirm}
          disabled={loading}
          style={{ opacity: loading ? 0.6 : 1 }}
          className="bg-indigo rounded-button py-4 items-center"
        >
          <Text className="text-offwhite font-semibold text-base">{loading ? "Sending…" : "Confirm & Send"}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
