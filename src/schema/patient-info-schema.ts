import { z } from "zod";

export const patientInfoSchema = z.object({
  reg_id: z.number().min(1, "Registration ID is required"),
  firstname: z.string().min(1, "First name is required"),
  middlename: z.string().optional(),
  lastname: z.string().min(1, "Last name is required"),
  extensionname: z.string().optional(),
  birthdate: z.string().min(1, "Birthdate is required"),
  sex: z.enum(["male", "female"], {
    required_error: "Sex is required",
    invalid_type_error: "Sex must be either male or female",
  }),
  mobile_number: z
    .string()
    .regex(/^09\d{9}$/, "Mobile number must start with 09 and be 11 digits")
    .optional(),
  chief_complaint: z.string().optional(),
});

export type PatientInfoFormData = z.infer<typeof patientInfoSchema>;

export type PatientInfoT = {
  id: number;
  created_at: string;
} & PatientInfoFormData;
