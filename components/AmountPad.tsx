import { Pressable, Text, View } from "react-native";

interface AmountPadProps {
  value: string;
  onChange: (value: string) => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

export function AmountPad({ value, onChange }: AmountPadProps) {
  function press(key: string) {
    if (key === "⌫") {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === "." && value.includes(".")) return;
    if (value.includes(".") && value.split(".")[1]?.length >= 2) return;
    onChange(value + key);
  }

  return (
    <View className="flex-row flex-wrap">
      {KEYS.map((key) => (
        <Pressable
          key={key}
          onPress={() => press(key)}
          className="w-1/3 aspect-square items-center justify-center"
        >
          <Text className="text-offwhite text-2xl font-mono">{key}</Text>
        </Pressable>
      ))}
    </View>
  );
}
