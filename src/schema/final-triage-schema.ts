// schemas/role.ts
import { z } from "zod";

export const finalTriageSchema = z.object({
  start_time: z.string().optional(),
  recommended_clinic: z.number().min(1, "Clinic is required"),
  recommended_service: z.number().min(1, "Service is required"),
  signs: z.array(z.number()).optional(),
  other_sign: z.string().optional(),
  disposition: z.string().min(1, "Disposition is required"),
});

export type FinalTriageFormData = z.infer<typeof finalTriageSchema>;

export type FinalTriageT = {
  ft_id: number;
} & FinalTriageFormData;
