import { useState } from "react";
import { Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

interface QRScannerProps {
  onScanned: (data: string) => void;
}

export function QRScanner({ onScanned }: QRScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [handled, setHandled] = useState(false);

  if (!permission) return <View className="flex-1 bg-navy" />;

  if (!permission.granted) {
    requestPermission();
    return (
      <View className="flex-1 bg-navy items-center justify-center px-6">
        <Text className="text-offwhite text-center">Camera access is needed to scan payment QR codes.</Text>
      </View>
    );
  }

  return (
    <CameraView
      className="flex-1"
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={({ data }) => {
        if (handled) return;
        setHandled(true);
        onScanned(data);
      }}
    />
  );
}
