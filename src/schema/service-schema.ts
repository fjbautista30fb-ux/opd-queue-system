import { z } from "zod";
import { TriageT } from "./triage-schema";
import { ClinicT } from "./clinic-schema";

// Type for one availability block
export const availabilitySchema = z.object({
  days: z.array(z.string()).min(1, "At least one day is required"),
  start_time: z.string().min(1, "Start time is required"),
  end_time: z.string().min(1, "End time is required"),
});

// Full service form schema including schedules
export const serviceSchema = z.object({
  service: z.string().min(1, "Service is required"),
  clinic_id: z.number().min(1, "Clinic is required"),
  triage_id: z.number().min(1, "Triage is required"),
  schedule_availability: z
    .array(availabilitySchema)
    .min(1, "At least one schedule is required"),
  service_code: z.string().min(1, "Service code is required"),
});

export type ServiceFormData = z.infer<typeof serviceSchema>;

// Server-returned service availability
export type ServiceAvailability = z.infer<typeof availabilitySchema> & {
  service_available_id: number;
  clinic_service_id: number;
};

// Full fetched service data
export type ServiceT = Omit<ServiceFormData, "schedule_availability"> & {
  clinic_service_id: number;
  clinic: ClinicT;
  triage: TriageT;
  service_availability: ServiceAvailability[];
  schedule_availability?: ServiceAvailability[];
};
