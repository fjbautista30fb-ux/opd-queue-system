// schemas/role.ts
import { z } from "zod";

export const userSchema = z.object({
  id: z.string().optional(), // present = update
  email: z.string().min(1, "Email is required"),
  password: z.string().optional(), // required only when creating
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
  is_active: z.boolean().optional(), // required only when creating
});

export type UserFormData = z.infer<typeof userSchema>;
