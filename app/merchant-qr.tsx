import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { QRGenerator } from "@/components/QRGenerator";
import { useAuthStore } from "@/store/auth";
import { useTransactionsStore } from "@/store/transactions";
import { fetchTransactions } from "@/lib/transactions";

export default function MerchantQR() {
  const handle = useAuthStore((s) => s.handle);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const setTransactions = useTransactionsStore((s) => s.setTransactions);
  const [amount, setAmount] = useState("");
  const [generated, setGenerated] = useState(false);
  const [generatedAt, setGeneratedAt] = useState(0);
  const [received, setReceived] = useState<{ from: string } | null>(null);

  useEffect(() => {
    if (!generated || !walletAddress) return;
    const target = parseFloat(amount || "0");
    const interval = setInterval(async () => {
      try {
        const txns = await fetchTransactions(walletAddress);
        setTransactions(txns);
        const match = txns.find(
          (t) => t.direction === "in" && t.amount === target && t.timestamp >= generatedAt
        );
        if (match) {
          setReceived({ from: match.counterparty });
          clearInterval(interval);
        }
      } catch {
        // backend not reachable yet — stay in waiting state
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [generated, generatedAt, walletAddress]);

  function generate() {
    if (!parseFloat(amount || "0")) return;
    setGeneratedAt(Date.now());
    setGenerated(true);
    setReceived(null);
  }

  return (
    <View className="flex-1 bg-navy px-8 pt-16">
      <View className="flex-row items-center mb-10 gap-4">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </Pressable>
        <Text className="text-offwhite text-xl font-bold">Payment Request</Text>
      </View>

      {!generated ? (
        <>
          <Text className="text-offwhite/60 mb-2">Amount</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor="#F8FAFC55"
            className="text-offwhite text-3xl font-mono bg-white/5 border border-white/10 rounded-button px-4 py-3 mb-10"
          />
          <Pressable onPress={generate} className="bg-indigo rounded-button py-4 items-center">
            <Text className="text-offwhite font-semibold">Generate QR</Text>
          </Pressable>
        </>
      ) : (
        <>
          <QRGenerator value={`flowra://pay?to=${handle}&amount=${amount}`} />
          <Text className="text-offwhite text-center text-xl font-mono mt-6">${amount}</Text>

          {received ? (
            <Text className="text-mint text-center mt-6">
              ✅ ${amount} received{"\n"}from @{received.from}
            </Text>
          ) : (
            <Text className="text-offwhite/50 text-center mt-6">⏳ Waiting...</Text>
          )}

          <Pressable
            onPress={() => {
              setGenerated(false);
              setAmount("");
            }}
            className="border border-white/20 rounded-button py-3 items-center mt-10"
          >
            <Text className="text-offwhite/80 font-semibold">New Request</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
