import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { QRGenerator } from "@/components/QRGenerator";
import { useAuthStore } from "@/store/auth";

export default function Receive() {
  const handle = useAuthStore((s) => s.handle);
  const [copied, setCopied] = useState(false);

  async function copyHandle() {
    await Clipboard.setStringAsync(`@${handle}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <View className="flex-1 bg-navy px-8 pt-16">
      <View className="flex-row items-center mb-10 gap-4">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </Pressable>
        <Text className="text-offwhite text-xl font-bold">Receive</Text>
      </View>

      <QRGenerator value={`flowra://send?to=${handle}`} />

      <Text className="text-offwhite text-2xl font-semibold text-center mt-8">@{handle}</Text>

      <Pressable onPress={copyHandle} className="bg-white/10 rounded-button py-3 items-center mt-6">
        <Text className="text-offwhite font-semibold">{copied ? "Copied!" : "Copy Handle"}</Text>
      </Pressable>

      <Text className="text-offwhite/50 text-center mt-8 leading-5">
        Share your handle or QR to receive USDC instantly.
      </Text>
    </View>
  );
}
