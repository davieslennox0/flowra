import { Text, View } from "react-native";
import { router } from "expo-router";
import { QRScanner } from "@/components/QRScanner";
import { useScanStore } from "@/store/scan";

export default function Scan() {
  const setLastScan = useScanStore((s) => s.setLastScan);

  function handleScanned(data: string) {
    setLastScan(data);
    router.back();
  }

  return (
    <View className="flex-1 bg-navy">
      <QRScanner onScanned={handleScanned} />
      <View className="absolute top-16 left-0 right-0 items-center">
        <Text className="text-offwhite bg-black/50 px-4 py-2 rounded-full">Scan a Flowra QR code</Text>
      </View>
    </View>
  );
}
