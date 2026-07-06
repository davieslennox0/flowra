import { create } from "zustand";

export interface Transaction {
  id: string;
  direction: "in" | "out";
  amount: number;
  counterparty: string;
  note: string;
  encrypted: boolean;
  blobId: string;
  timestamp: number;
}

interface TransactionsState {
  transactions: Transaction[];
  setTransactions: (txns: Transaction[]) => void;
  addTransaction: (txn: Transaction) => void;
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
  transactions: [],
  setTransactions: (transactions) => set({ transactions }),
  addTransaction: (txn) => set((state) => ({ transactions: [txn, ...state.transactions] })),
}));
