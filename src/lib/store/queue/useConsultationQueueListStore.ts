// lib/store/useQueueStore.ts

import { create } from "zustand";
import { QueueItem } from "./useInitialQueueListStore";
import { sortQueue } from "@/lib/helper/insertSort";

export type QueueStore = {
  queue: QueueItem[];
  setQueue: (items: QueueItem[]) => void;
  addQueueItem: (item: QueueItem) => void;
  updateQueueItem: (item: QueueItem) => void;
  removeQueueItem: (id: string) => void;
};

export const useConsultationQueueStore = create<QueueStore>((set) => ({
  queue: [],
  setQueue: (items) => set({ queue: items }),
  addQueueItem: (item) =>
    set((state) => ({
      queue: sortQueue([...state.queue, item]),
    })),
  updateQueueItem: (updatedItem) =>
    set((state) => ({
      queue: sortQueue(
        state.queue.map((item) =>
          item.id === updatedItem.id ? updatedItem : item
        )
      ),
    })),
  removeQueueItem: (id) =>
    set((state) => ({
      queue: sortQueue(state.queue.filter((item) => item.id !== id)),
    })),
}));
