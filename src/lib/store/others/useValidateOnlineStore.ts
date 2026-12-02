import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { create } from "zustand";

type ValidateOnlineStore = {
  selectedItem: QueueItem | null;
  setSelectedItem: (item: QueueItem | null) => void;
  clearSelectedItem: () => void;
};

export const useValidateOnlineStore = create<ValidateOnlineStore>((set) => ({
  selectedItem: null,
  setSelectedItem: (item) => set({ selectedItem: item }),
  clearSelectedItem: () => set({ selectedItem: null }),
}));
