// schemas/role.ts
import { z } from "zod";

export const initialTriageSchema = z.object({
  // Existing fields
  start_time: z.string().optional(),
  patient_type: z.number().min(1, "Patient type is required"),
  preferred_clinic: z.number().min(1, "Clinic is required"),
  preferred_service: z.number().min(1, "Service type is required"),
  is_new: z.boolean().optional(),
  traveled_location: z.string().optional(),
  symptoms: z.array(z.number()).optional(),
  failed_remark: z.string().optional(),
});

export type InitialTriageFormData = z.infer<typeof initialTriageSchema>;

export type InitialTriageT = {
  initial_triage_id: number;
} & InitialTriageFormData;
