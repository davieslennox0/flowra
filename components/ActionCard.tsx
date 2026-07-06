import { Pressable, Text, View } from "react-native";

interface ActionCardProps {
  label: string;
  icon: string;
  onPress: () => void;
  full?: boolean;
}

export function ActionCard({ label, icon, onPress, full }: ActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`bg-white/5 border border-white/10 rounded-card items-center justify-center py-5 ${
        full ? "w-full flex-row gap-3" : "flex-1"
      }`}
    >
      <Text className="text-2xl">{icon}</Text>
      <Text className="text-offwhite font-semibold mt-1">{label}</Text>
    </Pressable>
  );
}
