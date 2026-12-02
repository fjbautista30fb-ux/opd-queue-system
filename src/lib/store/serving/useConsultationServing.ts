import { create } from "zustand";
import { persist } from "zustand/middleware";
import { QueueItem } from "../queue/useInitialQueueListStore";

export type ServingT = QueueItem & { start_time: string };
type State = {
  serving: ServingT | null;
  setServing: (serving: ServingT) => void;
  resetData: () => void;
};

export const useConsultationServing = create<State>()(
  persist(
    (set) => ({
      serving: null,
      setServing: (serving: ServingT) => set({ serving }),

      resetData: () => set({ serving: null }),
    }),
    {
      name: "zustand-current-serving-consultation",
    }
  )
);
