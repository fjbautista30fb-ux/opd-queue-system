import { create } from "zustand";

type QueueFilterType = "all" | "regular" | "priority";
export type PrefixType = "RG" | "OA" | "FL" | "PR" | "SW";

interface QueueFilterState {
  queueFilter: QueueFilterType;
  selectedPrefixes: PrefixType[];
  setQueueFilter: (filter: QueueFilterType) => void;
  setSelectedPrefixes: (prefixes: PrefixType[]) => void;
  togglePrefix: (prefix: PrefixType) => void;
  clearPrefixes: () => void;
}

export const useQueueFilterStore = create<QueueFilterState>((set, get) => ({
  queueFilter: "all",
  selectedPrefixes: [],
  setQueueFilter: (filter) => set({ queueFilter: filter }),
  setSelectedPrefixes: (prefixes) => set({ selectedPrefixes: prefixes }),
  togglePrefix: (prefix) => {
    const { selectedPrefixes } = get();
    const newPrefixes = selectedPrefixes.includes(prefix)
      ? selectedPrefixes.filter(p => p !== prefix)
      : [...selectedPrefixes, prefix];
    set({ selectedPrefixes: newPrefixes });
  },
  clearPrefixes: () => set({ selectedPrefixes: [] }),
}));
