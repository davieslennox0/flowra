import { useMemo } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/auth";
import { useTransactionsStore } from "@/store/transactions";
import { TransactionCard } from "@/components/TransactionCard";

function isToday(timestamp: number) {
  const d = new Date(timestamp);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export default function Merchant() {
  const handle = useAuthStore((s) => s.handle);
  const transactions = useTransactionsStore((s) => s.transactions);

  const todays = useMemo(
    () => transactions.filter((t) => t.direction === "in" && isToday(t.timestamp)),
    [transactions]
  );
  const total = todays.reduce((sum, t) => sum + t.amount, 0);

  return (
    <View className="flex-1 bg-navy">
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
        <View className="flex-row items-center mb-10 gap-4">
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
          </Pressable>
          <Text className="text-offwhite text-xl font-bold">@{handle}</Text>
        </View>

        <Text className="text-offwhite/60 mb-1">Today</Text>
        <Text className="text-offwhite text-4xl font-mono font-bold">${total.toFixed(2)}</Text>
        <Text className="text-offwhite/50 mt-1">{todays.length} payments</Text>

        <Pressable
          onPress={() => router.push("/merchant-qr")}
          className="bg-indigo rounded-button py-4 items-center mt-8"
        >
          <Text className="text-offwhite font-semibold">+ New Payment QR</Text>
        </Pressable>

        <Text className="text-offwhite/60 mt-10 mb-2 font-medium">Recent</Text>
        {todays.length === 0 ? (
          <Text className="text-offwhite/40 py-4">No payments yet today.</Text>
        ) : (
          todays.map((txn) => <TransactionCard key={txn.id} transaction={txn} />)
        )}

        <Pressable
          onPress={() => Alert.alert("Settle to Bank", "Bank settlement isn't wired up yet.")}
          className="border border-white/20 rounded-button py-4 items-center mt-10"
        >
          <Text className="text-offwhite/80 font-semibold">Settle to Bank</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
