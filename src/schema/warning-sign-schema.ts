// schemas/role.ts
import { z } from "zod";

export const warningSignSchema = z.object({
  warning_sign: z.string().min(1, "Warning sign is required"),
});

export type WarningSignFormData = z.infer<typeof warningSignSchema>;

export type WarningSignT = {
  ws_id: number;
} & WarningSignFormData;
