// schemas/role.ts
import { z } from "zod";

export const triageSchema = z.object({
  triage_name: z.string().min(1, "Triage name is required"),
});

export type TriageFormData = z.infer<typeof triageSchema>;

export type TriageT = {
  triage_id: number;
} & TriageFormData;
