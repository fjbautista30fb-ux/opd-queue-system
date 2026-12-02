import { create } from "zustand";
import { persist } from "zustand/middleware";

export type FormData = {
  triage_id: number;
  triage_name: string;
  // Optional clinic and service info for doctors
  clinic_id?: number;
  clinic_name?: string;
  clinic_code?: string;
  service_id?: number;
  service_name?: string;
  service_code?: string;
};

type State = {
  data: FormData;
  setData: (newData: Partial<FormData>) => void;
  resetData: () => void;
  clearPersistedData: () => void;
};

export const useTriageStore = create<State>()(
  persist(
    (set) => ({
      data: { triage_id: 0, triage_name: "" } as FormData,
      setData: (newData) =>
        set((state) => ({
          data: {
            ...state.data,
            ...newData,
          },
        })),
      resetData: () => set({ data: { triage_id: 0, triage_name: "" } as FormData }),
      clearPersistedData: () => {
        // Clear from localStorage
        localStorage.removeItem("triage-store");
        // Reset the store state
        set({ data: { triage_id: 0, triage_name: "" } as FormData });
      },
    }),
    {
      name: "triage-store",
      partialize: (state) => ({ data: state.data }),
    }
  )
);
