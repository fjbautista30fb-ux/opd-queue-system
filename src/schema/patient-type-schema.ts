// schemas/role.ts
import { z } from "zod";

export const patientTypeSchema = z.object({
  priority_type: z.string().min(1, "Patient type is required"),
});

export type PatientTypeFormData = z.infer<typeof patientTypeSchema>;

export type PatientTypeT = {
  priority_id: number;
} & PatientTypeFormData;
