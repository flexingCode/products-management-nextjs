"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AppState = {
  ready: boolean;
  setReady: (ready: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ready: false,
      setReady: (ready) => set({ ready }),
    }),
    { name: "prueba-goes-app" },
  ),
);
