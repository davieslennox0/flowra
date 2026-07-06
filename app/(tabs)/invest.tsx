import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useAuthStore } from "@/store/auth";
import { useSavingsStore } from "@/store/savings";
import { APYBadge } from "@/components/APYBadge";
import { SavingsChart } from "@/components/SavingsChart";
import { AmountPad } from "@/components/AmountPad";
import { getApy, getSavingsBalance, getEarnedYield } from "@/lib/savings";

export default function Invest() {
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const { principal, earned, apy, history, setSavings } = useSavingsStore();
  const [panel, setPanel] = useState<"add" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    getApy().then((apy) => setSavings({ apy })).catch(() => {});
    if (!walletAddress) return;
    const addr = walletAddress as `0x${string}`;
    Promise.all([getSavingsBalance(addr), getEarnedYield(addr)])
      .then(([bal, yieldEarned]) => {
        const balanceUsd = Number(bal) / 1e6;
        setSavings({
          principal: balanceUsd,
          earned: Number(yieldEarned) / 1e6,
          history: [...history, { timestamp: Date.now(), balance: balanceUsd }],
        });
      })
      .catch(() => {});
  }, [walletAddress]);

  function submit() {
    const value = parseFloat(amount || "0");
    if (!value) return;
    // Wallet signing for Circle Programmable Wallets (vs. a raw viem
    // WalletClient) isn't wired up yet — see lib/circle.ts. Update local
    // state optimistically so the flow is demoable end to end.
    setSavings({
      principal: panel === "add" ? principal + value : Math.max(0, principal - value),
      history: [...history, { timestamp: Date.now(), balance: principal + (panel === "add" ? value : -value) }],
    });
    Alert.alert(panel === "add" ? "Deposited" : "Withdrawn", `$${value.toFixed(2)}`);
    setAmount("");
    setPanel(null);
  }

  return (
    <ScrollView className="flex-1 bg-navy" contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
      <Text className="text-offwhite text-2xl font-bold mb-6">Savings</Text>

      <View className="items-center">
        <Text className="text-offwhite text-4xl font-mono font-bold">${principal.toFixed(2)}</Text>
        <Text className="text-offwhite/50 mt-1 mb-4">earning</Text>
        <APYBadge apy={apy} />
      </View>

      <View className="mt-8">
        <Text className="text-offwhite/60 mb-1">Earned so far</Text>
        <Text className="text-mint text-2xl font-mono font-semibold">${earned.toFixed(2)} 💚</Text>
      </View>

      <View className="mt-8 bg-white/5 border border-white/10 rounded-card p-2">
        <SavingsChart data={history} />
      </View>

      {panel ? (
        <View className="mt-8">
          <Text className="text-offwhite text-3xl font-mono text-center mb-2">${amount || "0.00"}</Text>
          <AmountPad value={amount} onChange={setAmount} />
          <View className="flex-row gap-3 mt-2">
            <Pressable onPress={() => setPanel(null)} className="flex-1 border border-white/20 rounded-button py-4 items-center">
              <Text className="text-offwhite/70 font-semibold">Cancel</Text>
            </Pressable>
            <Pressable onPress={submit} className="flex-1 bg-amber rounded-button py-4 items-center">
              <Text className="text-navy font-semibold">{panel === "add" ? "Add" : "Withdraw"}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View className="flex-row gap-3 mt-8">
          <Pressable onPress={() => setPanel("add")} className="flex-1 bg-amber rounded-button py-4 items-center">
            <Text className="text-navy font-semibold">Add</Text>
          </Pressable>
          <Pressable onPress={() => setPanel("withdraw")} className="flex-1 border border-amber/40 rounded-button py-4 items-center">
            <Text className="text-amber font-semibold">Withdraw</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}
