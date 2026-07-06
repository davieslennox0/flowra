import { create } from "zustand";

interface SavingsPoint {
  timestamp: number;
  balance: number;
}

interface SavingsState {
  principal: number;
  earned: number;
  apy: number;
  history: SavingsPoint[];
  setSavings: (data: Partial<Pick<SavingsState, "principal" | "earned" | "apy" | "history">>) => void;
}

export const useSavingsStore = create<SavingsState>((set) => ({
  principal: 0,
  earned: 0,
  apy: 4.2,
  history: [],
  setSavings: (data) => set(data),
}));
