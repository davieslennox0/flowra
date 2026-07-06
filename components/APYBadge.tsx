import { Text, View } from "react-native";

interface APYBadgeProps {
  apy: number;
}

export function APYBadge({ apy }: APYBadgeProps) {
  return (
    <View className="bg-amber/15 border border-amber/30 rounded-full px-4 py-1 self-center">
      <Text className="text-amber font-semibold">{apy.toFixed(1)}% APY</Text>
    </View>
  );
}
