import { create } from "zustand";
import { persist } from "zustand/middleware";

type ServingC = Partial<{ clinic_code: string; service_code: string }>;
type State = {
  servingClinic: ServingC | null;
  setClinic: (servingClinic: ServingC) => void; //clinic_code
  resetClinic: () => void;
};

export const useServingClinicStore = create<State>()(
  persist(
    (set) => ({
      servingClinic: null,
      setClinic: (servingClinic: ServingC) => set({ servingClinic }), //clinic_code

      resetClinic: () => set({ servingClinic: null }),
    }),
    {
      name: "zustand-current-clinic",
    }
  )
);
