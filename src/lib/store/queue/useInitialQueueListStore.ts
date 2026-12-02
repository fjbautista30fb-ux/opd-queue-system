// lib/store/useQueueStore.ts
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { create } from "zustand";

export type QueueItem = {
  id: string;
  date: string;
  queue_code: string;
  registration: number;
  triage: number;
  status: "waiting" | "serving" | "skipped" | "done";
  step: QueueStepsT;
  served_by: string;
};

type QueueStore = {
  queue: QueueItem[];
  setQueue: (items: QueueItem[]) => void;
  addQueueItem: (item: QueueItem) => void;
  updateQueueItem: (item: QueueItem) => void;
  removeQueueItem: (id: string) => void;
};

export const useInitialQueueStore = create<QueueStore>((set) => ({
  queue: [],
  setQueue: (items) => set({ queue: items }),
  addQueueItem: (item) => set((state) => ({ queue: [...state.queue, item] })),
  updateQueueItem: (updatedItem) =>
    set((state) => ({
      queue: state.queue.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
    })),
  removeQueueItem: (id) =>
    set((state) => ({
      queue: state.queue.filter((item) => item.id !== id),
    })),
}));
