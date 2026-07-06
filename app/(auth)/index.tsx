import { useEffect } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/store/auth";

export default function Splash() {
  const handle = useAuthStore((s) => s.handle);

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(handle ? "/(tabs)/home" : "/(auth)/login");
    }, 800);
    return () => clearTimeout(timer);
  }, [handle]);

  return (
    <View className="flex-1 bg-navy items-center justify-center px-8">
      <Text className="text-indigo text-4xl font-bold">◎ flowra</Text>
      <Text className="text-offwhite/50 mt-2">money that flows</Text>
    </View>
  );
}
