import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";

interface BalanceDisplayProps {
  amount: number;
  label?: string;
}

export function BalanceDisplay({ amount, label = "available" }: BalanceDisplayProps) {
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [amount]);

  return (
    <View className="items-center">
      <Animated.Text
        style={{ transform: [{ scale }] }}
        className="text-offwhite text-5xl font-mono font-bold"
      >
        ${amount.toFixed(2)}
      </Animated.Text>
      <Text className="text-offwhite/50 mt-1">{label}</Text>
    </View>
  );
}
