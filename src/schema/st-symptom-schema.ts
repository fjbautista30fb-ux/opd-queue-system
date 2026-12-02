// schemas/role.ts
import { z } from "zod";

export const stSymptomSchema = z.object({
  st_id: z.number().min(1, "Screen tool is required"),
  symptom: z.string().min(1, "Tool name is required"),
});

export type StSymptomFormData = z.infer<typeof stSymptomSchema>;

export type StSymptomT = {
  id: number;
} & StSymptomFormData;
