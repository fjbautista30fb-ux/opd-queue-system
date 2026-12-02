// schemas/role.ts
import { z } from "zod";

export const healthDeclarationSchema = z.object({
  symptom: z.string().min(1, "Symptom is required"),
});

export type HealthDeclarationFormData = z.infer<typeof healthDeclarationSchema>;

export type HealthDeclarationT = {
  hd_id: number;
} & HealthDeclarationFormData;
