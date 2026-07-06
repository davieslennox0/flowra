import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { HandleInput } from "@/components/HandleInput";
import { AmountPad } from "@/components/AmountPad";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { usePrivacyStore } from "@/store/privacy";
import { useScanStore } from "@/store/scan";

function parseScanTarget(data: string): string | null {
  try {
    const url = new URL(data);
    const to = url.searchParams.get("to");
    if (to) return to;
  } catch {
    // not a URL — treat raw scanned text as a bare handle
  }
  return data.replace(/^@/, "") || null;
}

export default function Send() {
  const privacyOn = usePrivacyStore((s) => s.privacyOn);
  const lastScan = useScanStore((s) => s.lastScan);
  const setLastScan = useScanStore((s) => s.setLastScan);

  const [handle, setHandle] = useState("");
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!lastScan) return;
    const target = parseScanTarget(lastScan);
    if (target) setHandle(target);
    setLastScan(null);
  }, [lastScan]);

  const canSend = !!resolvedAddress && parseFloat(amount || "0") > 0;

  function submit() {
    if (!canSend) return;
    router.push({
      pathname: "/confirm-send",
      params: { handle, address: resolvedAddress!, amount, note, encrypted: privacyOn ? "1" : "0" },
    });
  }

  return (
    <View className="flex-1 bg-navy">
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
        <View className="flex-row items-center mb-8 gap-4">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
          </Pressable>
          <Text className="text-offwhite text-xl font-bold">Send</Text>
        </View>

        <Text className="text-offwhite/60 mb-2">To</Text>
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <HandleInput value={handle} onChangeText={setHandle} onResolved={setResolvedAddress} />
          </View>
          <Pressable onPress={() => router.push("/scan")} className="bg-white/5 border border-white/10 rounded-button p-3">
            <Ionicons name="qr-code-outline" size={20} color="#F8FAFC" />
          </Pressable>
        </View>

        <Text className="text-offwhite text-5xl font-mono font-bold text-center mt-10">
          ${amount || "0.00"}
        </Text>

        <AmountPad value={amount} onChange={setAmount} />

        <View className="mt-6">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-offwhite/60">Note</Text>
            {privacyOn && <PrivacyBadge />}
          </View>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What's it for?"
            placeholderTextColor="#F8FAFC55"
            className="bg-white/5 border border-white/10 rounded-button px-4 py-3 text-offwhite"
          />
        </View>

        <Pressable
          onPress={submit}
          style={{ opacity: canSend ? 1 : 0.5 }}
          className="bg-indigo rounded-button py-4 items-center mt-10"
        >
          <Text className="text-offwhite font-semibold text-base">Send Now</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
