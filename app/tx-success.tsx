import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TxSuccess() {
  const params = useLocalSearchParams<{ handle: string; amount: string }>();
  const amount = parseFloat(params.amount || "0");

  return (
    <View className="flex-1 bg-navy items-center justify-center px-8">
      <View className="bg-mint/15 rounded-full p-5 mb-6">
        <Ionicons name="checkmark" size={48} color="#10B981" />
      </View>
      <Text className="text-offwhite text-2xl font-bold">${amount.toFixed(2)} sent</Text>
      <Text className="text-offwhite/50 mt-2">to @{params.handle}</Text>

      <Pressable
        onPress={() => router.replace("/(tabs)/home")}
        className="bg-indigo rounded-button py-4 px-10 items-center mt-12 w-full"
      >
        <Text className="text-offwhite font-semibold text-base">Done</Text>
      </Pressable>
    </View>
  );
}
