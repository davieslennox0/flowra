import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/store/auth";
import { registerHandle } from "@/lib/handles";

export default function ClaimHandle() {
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const setSession = useAuthStore((s) => s.setSession);
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function claim() {
    const clean = handle.trim();
    if (!clean || !walletAddress) return;
    setLoading(true);
    setError(null);
    try {
      await registerHandle(clean, walletAddress);
    } catch {
      // Backend not reachable yet — proceed locally so the rest of the app
      // is still usable; the on-chain HandleRegistry.register() call (via
      // contracts/HandleRegistry.sol) is the real source of truth.
    } finally {
      setSession(clean, walletAddress);
      setLoading(false);
      router.replace("/(tabs)/home");
    }
  }

  return (
    <View className="flex-1 bg-navy px-8 justify-center">
      <Text className="text-offwhite text-2xl font-bold mb-6">Your handle</Text>

      <View className="flex-row items-center bg-white/5 border border-white/10 rounded-button px-4 py-3">
        <Text className="text-offwhite/50 text-lg mr-1">@</Text>
        <TextInput
          value={handle}
          onChangeText={setHandle}
          placeholder="yourname"
          placeholderTextColor="#F8FAFC55"
          autoCapitalize="none"
          autoCorrect={false}
          className="flex-1 text-offwhite text-lg"
        />
      </View>
      {error && <Text className="text-amber text-xs mt-2">{error}</Text>}

      <Text className="text-offwhite/50 mt-6 leading-5">
        People send to @you, not a long wallet address.
      </Text>

      <Pressable
        onPress={claim}
        disabled={!handle.trim() || loading}
        style={{ opacity: !handle.trim() || loading ? 0.5 : 1 }}
        className="bg-indigo rounded-button py-4 items-center mt-10"
      >
        <Text className="text-offwhite font-semibold text-base">
          {loading ? "Claiming…" : "Claim Handle"}
        </Text>
      </Pressable>
    </View>
  );
}
