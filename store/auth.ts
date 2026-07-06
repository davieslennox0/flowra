import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Mode = "personal" | "merchant";

interface AuthState {
  handle: string | null;
  walletAddress: string | null;
  mode: Mode;
  setSession: (handle: string, walletAddress: string) => void;
  setWallet: (walletAddress: string) => void;
  setMode: (mode: Mode) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      handle: null,
      walletAddress: null,
      mode: "personal",
      setSession: (handle, walletAddress) => set({ handle, walletAddress }),
      setWallet: (walletAddress) => set({ walletAddress }),
      setMode: (mode) => set({ mode }),
      logout: () => set({ handle: null, walletAddress: null, mode: "personal" }),
    }),
    {
      name: "flowra-auth",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
