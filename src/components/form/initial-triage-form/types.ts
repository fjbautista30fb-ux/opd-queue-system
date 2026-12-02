import { UseFormReturn } from "react-hook-form";
import { UseQueryResult } from "@tanstack/react-query";
import { PatientTypeT } from "@/schema/patient-type-schema";
import { ClinicT } from "@/schema/clinic-schema";
import { ServiceT } from "@/schema/service-schema";
import { StSymptomT } from "@/schema/st-symptom-schema";
import { CombinedFormData } from "@/hooks/inital-triage-hooks/it-form-hook";

// Screen tool with symptoms
export interface ScreenToolWithSymptoms {
  screen_tool: string;
  st_symptom: StSymptomT[];
}

// Service option for combobox
export interface ServiceOption {
  label: string;
  value: number;
  disabled: boolean;
  service: ServiceT;
  timeSlots: string;
}

// Props interfaces
export interface PatientInfoSectionProps {
  form: UseFormReturn<CombinedFormData>;
}

export interface TriageInfoSectionProps {
  form: UseFormReturn<CombinedFormData>;
  getPatientTypes: UseQueryResult<PatientTypeT[], Error>;
  filteredClinics: ClinicT[];
  filteredServices: ServiceT[];
  getSymptomsFromST: UseQueryResult<ScreenToolWithSymptoms[], Error>;
  setSelectedClinic: (clinic: number) => void;
}

export interface SecuritySectionProps {
  form: UseFormReturn<CombinedFormData>;
  isPassed: boolean;
  setIsPassed: (value: boolean) => void;
}

export interface FormActionsProps {
  form: UseFormReturn<CombinedFormData>;
  hasStoredData: boolean;
  clearFormData: () => void;
}

export interface StoredDataIndicatorProps {
  hasStoredData: boolean;
}
