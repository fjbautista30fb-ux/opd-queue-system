// schemas/role.ts
import { z } from "zod";

export const screenToolSchema = z.object({
  screen_tool: z.string().min(1, "Tool name is required"),
});

export type ScreenToolFormData = z.infer<typeof screenToolSchema>;

export type ScreenToolT = {
  id: number;
} & ScreenToolFormData;
