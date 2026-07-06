import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/store/auth";
import { startGoogleLogin, initCircleWallet } from "@/lib/circle";

function mockWalletAddress(): string {
  const bytes = Array.from({ length: 20 }, () => Math.floor(Math.random() * 256));
  return "0x" + bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function Login() {
  const setWallet = useAuthStore((s) => s.setWallet);
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setLoading(true);
    try {
      // TODO before submission: swap this stub for real Google OAuth
      // (expo-auth-session) feeding a real idToken into startGoogleLogin.
      const session = await startGoogleLogin("dev-id-token");
      await initCircleWallet(session);
      setWallet(session.userToken);
    } catch {
      // Backend / Circle not configured yet in this environment — fall back
      // to a mock wallet so the rest of the flow is still demoable.
      setWallet(mockWalletAddress());
    } finally {
      setLoading(false);
      router.replace("/(auth)/claim-handle");
    }
  }

  return (
    <View className="flex-1 bg-navy items-center justify-center px-8">
      <Text className="text-indigo text-4xl font-bold">◎ flowra</Text>
      <Text className="text-offwhite/50 mt-2 mb-16">money that flows</Text>

      <Pressable
        onPress={handleGoogleLogin}
        disabled={loading}
        className="bg-white rounded-button px-6 py-4 w-full items-center"
      >
        <Text className="text-navy font-semibold text-base">
          {loading ? "Signing in…" : "Continue with Google"}
        </Text>
      </Pressable>
    </View>
  );
}
