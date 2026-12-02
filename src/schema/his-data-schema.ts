import { z } from "zod";

export const hisDataSchema = z.object({
  reg_id: z.number().min(1, "Registration ID is required"),
  hospital_number: z.string().nullable().optional().or(z.literal("")),
  is_duplicated: z.boolean(),
  has_previous_record: z.boolean(),
});

export type HisDataFormData = z.infer<typeof hisDataSchema>; 