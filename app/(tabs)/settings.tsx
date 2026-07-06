import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useAuthStore } from "@/store/auth";
import { usePrivacyStore } from "@/store/privacy";

function truncate(address: string) {
  return address.length > 10 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address;
}

export default function Settings() {
  const { handle, walletAddress, mode, setMode } = useAuthStore();
  const { privacyOn, toggle } = usePrivacyStore();
  const [bridgeOpen, setBridgeOpen] = useState(false);
  const [bridgeAmount, setBridgeAmount] = useState("");

  function submitBridge() {
    const value = parseFloat(bridgeAmount || "0");
    if (!value) return;
    // CCTP bridging (see lib/cctp.ts) needs TokenMessenger/MessageTransmitter
    // addresses from Circle's docs plus a signer wired to the user's Circle
    // wallet — not yet configured in this environment.
    Alert.alert("Bridge not configured", "CCTP contract addresses haven't been set yet — see .env.example.");
    setBridgeAmount("");
    setBridgeOpen(false);
  }

  return (
    <ScrollView className="flex-1 bg-navy" contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
      <Text className="text-offwhite text-2xl font-bold mb-8">Settings</Text>

      <Text className="text-offwhite/40 uppercase text-xs font-semibold mb-3">Privacy</Text>
      <View className="flex-row items-center justify-between bg-white/5 border border-white/10 rounded-card px-4 py-4">
        <Text className="text-offwhite">Encrypt notes</Text>
        <Switch
          value={privacyOn}
          onValueChange={toggle}
          trackColor={{ false: "#FFFFFF22", true: "#6366F1" }}
        />
      </View>
      <Text className="text-offwhite/40 text-xs mt-2 mb-8 leading-5">
        Notes stored on Walrus, readable only by recipient.
      </Text>

      <Text className="text-offwhite/40 uppercase text-xs font-semibold mb-3">Profile</Text>
      <View className="bg-white/5 border border-white/10 rounded-card px-4 py-4 gap-3 mb-8">
        <View className="flex-row justify-between">
          <Text className="text-offwhite/60">Handle</Text>
          <Text className="text-offwhite font-mono">@{handle}</Text>
        </View>
        <Pressable
          className="flex-row justify-between"
          onPress={() => walletAddress && Clipboard.setStringAsync(walletAddress)}
        >
          <Text className="text-offwhite/60">Wallet</Text>
          <Text className="text-offwhite font-mono">{walletAddress ? truncate(walletAddress) : "—"}</Text>
        </Pressable>
      </View>

      <Text className="text-offwhite/40 uppercase text-xs font-semibold mb-3">Mode</Text>
      <View className="flex-row bg-white/5 border border-white/10 rounded-card p-1 mb-8">
        <Pressable
          onPress={() => setMode("personal")}
          className={`flex-1 items-center py-3 rounded-button ${mode === "personal" ? "bg-indigo" : ""}`}
        >
          <Text className="text-offwhite font-medium">Personal</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode("merchant")}
          className={`flex-1 items-center py-3 rounded-button ${mode === "merchant" ? "bg-indigo" : ""}`}
        >
          <Text className="text-offwhite font-medium">Merchant</Text>
        </Pressable>
      </View>

      <Text className="text-offwhite/40 uppercase text-xs font-semibold mb-3">Bridge</Text>
      {bridgeOpen ? (
        <View className="bg-white/5 border border-white/10 rounded-card px-4 py-4 gap-3">
          <Text className="text-offwhite/60 text-sm">Amount (USDC)</Text>
          <TextInput
            value={bridgeAmount}
            onChangeText={setBridgeAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor="#F8FAFC55"
            className="text-offwhite font-mono text-lg"
          />
          <View className="flex-row gap-3 mt-2">
            <Pressable onPress={() => setBridgeOpen(false)} className="flex-1 border border-white/20 rounded-button py-3 items-center">
              <Text className="text-offwhite/70 font-semibold">Cancel</Text>
            </Pressable>
            <Pressable onPress={submitBridge} className="flex-1 bg-indigo rounded-button py-3 items-center">
              <Text className="text-offwhite font-semibold">Bridge</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => setBridgeOpen(true)}
          className="bg-white/5 border border-white/10 rounded-card px-4 py-4 flex-row items-center justify-between"
        >
          <Text className="text-offwhite">Bring USDC in</Text>
          <Text className="text-offwhite/50">→</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
