// schemas/role.ts
import { z } from "zod";

export const roleSchema = z.object({
  role: z.string().min(1, "Role name is required"),
  permissions: z
    .array(z.string())
    .nonempty("At least one permission is required"),
});

export type RoleFormData = z.infer<typeof roleSchema>;

export type RoleT = {
  role_id: number;
} & RoleFormData;
