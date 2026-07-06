import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/store/auth";
import { useTransactionsStore } from "@/store/transactions";
import { BalanceDisplay } from "@/components/BalanceDisplay";
import { ActionCard } from "@/components/ActionCard";
import { TransactionCard } from "@/components/TransactionCard";
import { getUsdcBalance } from "@/lib/balance";
import { fetchTransactions } from "@/lib/transactions";

export default function Home() {
  const handle = useAuthStore((s) => s.handle);
  const mode = useAuthStore((s) => s.mode);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const transactions = useTransactionsStore((s) => s.transactions);
  const setTransactions = useTransactionsStore((s) => s.setTransactions);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    if (!walletAddress) return;
    getUsdcBalance(walletAddress as `0x${string}`).then(setBalance).catch(() => setBalance(0));
    fetchTransactions(walletAddress).then(setTransactions).catch(() => {});
  }, [walletAddress]);

  return (
    <ScrollView className="flex-1 bg-navy" contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
      <View className="flex-row items-center justify-between mb-8">
        <Text className="text-offwhite text-lg font-semibold">@{handle}</Text>
        <Ionicons name="notifications-outline" size={22} color="#F8FAFC" />
      </View>

      <BalanceDisplay amount={balance} />

      <View className="mt-10 gap-3">
        {mode === "merchant" ? (
          <ActionCard label="Merchant" icon="🏪" full onPress={() => router.push("/merchant")} />
        ) : (
          <>
            <View className="flex-row gap-3">
              <ActionCard label="Send" icon="↑" onPress={() => router.push("/send")} />
              <ActionCard label="Receive" icon="↓" onPress={() => router.push("/receive")} />
            </View>
            <ActionCard label="Merchant" icon="🏪" full onPress={() => router.push("/merchant")} />
          </>
        )}
      </View>

      <View className="mt-10">
        <Text className="text-offwhite/60 mb-2 font-medium">Recent</Text>
        {transactions.length === 0 ? (
          <Text className="text-offwhite/40 py-4">No transactions yet — send your first payment.</Text>
        ) : (
          transactions.map((txn) => <TransactionCard key={txn.id} transaction={txn} />)
        )}
      </View>
    </ScrollView>
  );
}
