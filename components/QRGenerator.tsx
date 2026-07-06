import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";

interface QRGeneratorProps {
  value: string;
  size?: number;
}

export function QRGenerator({ value, size = 220 }: QRGeneratorProps) {
  return (
    <View className="bg-white p-4 rounded-card self-center">
      <QRCode value={value} size={size} backgroundColor="#FFFFFF" color="#0A0F1E" />
    </View>
  );
}
