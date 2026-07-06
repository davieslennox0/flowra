import { create } from "zustand";

interface ScanState {
  lastScan: string | null;
  setLastScan: (data: string | null) => void;
}

export const useScanStore = create<ScanState>((set) => ({
  lastScan: null,
  setLastScan: (data) => set({ lastScan: data }),
}));
