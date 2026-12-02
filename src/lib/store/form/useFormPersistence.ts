import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CombinedFormData } from "@/hooks/inital-triage-hooks/it-form-hook";

interface FormPersistenceStore {
  formData: Partial<CombinedFormData>;
  setFormData: (data: Partial<CombinedFormData>) => void;
  updateFormField: <K extends keyof CombinedFormData>(
    field: K,
    value: CombinedFormData[K]
  ) => void;
  clearFormData: () => void;
  hasStoredData: () => boolean;
}

export const useFormPersistence = create<FormPersistenceStore>()(
  persist(
    (set, get) => ({
      formData: {},

      setFormData: (data) => {
        set({ formData: { ...get().formData, ...data } });
      },

      updateFormField: (field, value) => {
        set((state) => ({
          formData: {
            ...state.formData,
            [field]: value,
          },
        }));
      },

      clearFormData: () => {
        set({ formData: {} });
      },

      hasStoredData: () => {
        const { formData } = get();
        return Object.keys(formData).length > 0;
      },
    }),
    {
      name: "initial-triage-form-storage",
      // Optional: Add expiration logic
      partialize: (state) => ({ formData: state.formData }),
      // Optional: Add migration logic if needed
      version: 1,
    }
  )
);
