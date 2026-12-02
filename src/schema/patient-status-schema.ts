// schemas/role.ts
import { z } from "zod";

export const patientStatusSchema = z.object({
  patient_status: z.string().min(1, "Patient status is required"),
});

export type PatientStatusFormData = z.infer<typeof patientStatusSchema>;

export type PatientStatusT = {
  ps_id: number;
} & PatientStatusFormData;
