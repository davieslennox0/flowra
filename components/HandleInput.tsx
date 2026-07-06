import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { resolveHandle } from "@/lib/handles";

interface HandleInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onResolved: (address: string | null) => void;
}

export function HandleInput({ value, onChangeText, onResolved }: HandleInputProps) {
  const [status, setStatus] = useState<"idle" | "checking" | "found" | "not-found">("idle");

  useEffect(() => {
    const clean = value.replace(/^@/, "").trim();
    if (!clean) {
      setStatus("idle");
      onResolved(null);
      return;
    }
    setStatus("checking");
    const timer = setTimeout(async () => {
      const result = await resolveHandle(clean);
      if (result) {
        setStatus("found");
        onResolved(result.address);
      } else {
        setStatus("not-found");
        onResolved(null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <View>
      <View className="flex-row items-center bg-white/5 border border-white/10 rounded-button px-4 py-3">
        <Text className="text-offwhite/50 text-lg mr-1">@</Text>
        <TextInput
          value={value.replace(/^@/, "")}
          onChangeText={(t) => onChangeText(t.replace(/^@/, ""))}
          placeholder="handle"
          placeholderTextColor="#F8FAFC55"
          autoCapitalize="none"
          autoCorrect={false}
          className="flex-1 text-offwhite text-lg"
        />
      </View>
      {status === "checking" && <Text className="text-offwhite/40 text-xs mt-1 ml-1">Checking…</Text>}
      {status === "not-found" && <Text className="text-amber text-xs mt-1 ml-1">Handle not found</Text>}
      {status === "found" && <Text className="text-mint text-xs mt-1 ml-1">✓ @{value.replace(/^@/, "")}</Text>}
    </View>
  );
}
