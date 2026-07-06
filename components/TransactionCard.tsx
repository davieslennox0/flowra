import { Text, View } from "react-native";
import type { Transaction } from "@/store/transactions";
import { PrivacyBadge } from "./PrivacyBadge";

interface TransactionCardProps {
  transaction: Transaction;
}

export function TransactionCard({ transaction }: TransactionCardProps) {
  const isIn = transaction.direction === "in";
  return (
    <View className="flex-row items-center justify-between py-3 border-b border-white/5">
      <View className="flex-row items-center gap-2">
        <Text className="text-offwhite font-medium">@{transaction.counterparty}</Text>
        {transaction.encrypted && <PrivacyBadge />}
      </View>
      <Text className={`font-mono font-semibold ${isIn ? "text-mint" : "text-offwhite"}`}>
        {isIn ? "+" : "-"}${transaction.amount.toFixed(2)}
      </Text>
    </View>
  );
}
