import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface PrivacyState {
  privacyOn: boolean;
  setPrivacyOn: (on: boolean) => void;
  toggle: () => void;
}

export const usePrivacyStore = create<PrivacyState>()(
  persist(
    (set, get) => ({
      privacyOn: false,
      setPrivacyOn: (on) => set({ privacyOn: on }),
      toggle: () => set({ privacyOn: !get().privacyOn }),
    }),
    {
      name: "flowra-privacy",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
