import { create } from "zustand";
import { persist } from "zustand/middleware";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";

type ServingT = QueueItem & { start_time: string };
type State = {
  serving: ServingT | null;
  setServing: (serving: ServingT) => void;
  resetData: () => void;
};

export const useServingOpdHisQueueStore = create<State>()(
  persist(
    (set) => ({
      serving: null,
      setServing: (serving: ServingT) => set({ serving }),

      resetData: () => set({ serving: null }),
    }),
    {
      name: "zustand-current-serving-opd-his",
    }
  )
); 