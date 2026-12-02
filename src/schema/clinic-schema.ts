// schemas/role.ts
import { z } from "zod";

export const clinicSchema = z.object({
  clinic: z.string().min(1, "Clinic is required"),
  clinic_code: z.string().min(1, "Clinic code is required"),
});

export type ClinicFormData = z.infer<typeof clinicSchema>;

export type ClinicT = {
  clinic_id: number;
} & ClinicFormData;
