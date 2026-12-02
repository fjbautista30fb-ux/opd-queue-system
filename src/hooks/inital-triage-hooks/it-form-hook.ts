import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import { InitialTriageFormData } from "@/schema/initial-triage-schema";
import { PatientInfoFormData } from "@/schema/patient-info-schema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import {
  getAllPatientTypeOption,
  getAllServicesByTriageOption,
  getAllHealthDeclarationOption,
  getAllStSymptomOption,
} from "./form-get-functions";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useFormPersistence } from "@/lib/store/form/useFormPersistence";
import { ServiceT } from "@/schema/service-schema";
import { ClinicT } from "@/schema/clinic-schema";

// Combined schema for the form
const combinedFormSchema = z.object({
  // Patient Information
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

  // Triage Information
  start_time: z.string().optional(),
  patient_type: z.number().min(1, "Patient type is required"),
  preferred_clinic: z.number().min(1, "Clinic is required"),
  preferred_service: z.number().min(1, "Service type is required"),
  is_new: z.boolean().optional(),
  traveled_location: z.string().optional(),
  symptoms: z.array(z.number()).optional(),
  failed_remark: z.string().optional(),
});

export type CombinedFormData = z.infer<typeof combinedFormSchema>;

export default function useInitialFormHook(
  onSubmit: (data: {
    patientInfo: PatientInfoFormData;
    triageData: InitialTriageFormData;
  }) => void,
  onConfirm?: (arg: ConfirmDialogT) => void
) {
  const [selectedClinic, setSelectedClinic] = useState<number | null>(null);
  const triageId = useTriageStore((s) => s.data?.triage_id);

  // Zustand persist store for form data
  const { formData, setFormData, clearFormData } = useFormPersistence();

  const staleTime = Infinity;

  const getPatientTypes = useQuery({
    queryKey: ["patient-type", "form"],
    queryFn: getAllPatientTypeOption,
    staleTime,
  });

  const getServices = useQuery({
    queryKey: ["services", triageId, "form"],
    queryFn: () => getAllServicesByTriageOption(triageId ?? 0),
    staleTime,
  });

  const getSymptoms = useQuery({
    queryKey: ["health-declaration", "form"],
    queryFn: getAllHealthDeclarationOption,
    staleTime,
  });

  const getSymptomsFromST = useQuery({
    queryKey: ["st-symptoms", "form"],
    queryFn: getAllStSymptomOption,
    staleTime,
  });

  // Filter clinics based on selected triage services
  const filteredClinics: ClinicT[] = useMemo(() => {
    if (!getServices.data) return [];
    return Array.from(
      new Map(
        getServices.data.map((item) => [item.clinic.clinic_id, item.clinic])
      ).values()
    );
  }, [getServices.data]);

  const filteredServices: ServiceT[] = useMemo(() => {
    if (!getServices.data || !selectedClinic) return [];
    return getServices.data.filter(
      (s) => s.clinic_id === selectedClinic
    );
  }, [getServices.data, selectedClinic]);

  const form = useForm<CombinedFormData>({
    resolver: zodResolver(combinedFormSchema),
    defaultValues: {
      firstname: formData.firstname ?? "",
      middlename: formData.middlename ?? "",
      lastname: formData.lastname ?? "",
      extensionname: formData.extensionname ?? "",
      birthdate: formData.birthdate ?? "",
      sex: formData.sex ?? undefined,
      mobile_number: formData.mobile_number ?? "",
      chief_complaint: formData.chief_complaint ?? "",
      start_time: formData.start_time ?? "",
      patient_type: formData.patient_type ?? undefined,
      preferred_clinic: formData.preferred_clinic ?? undefined,
      preferred_service: formData.preferred_service ?? undefined,
      is_new: formData.is_new ?? true,
      traveled_location: formData.traveled_location ?? "",
      symptoms: Array.isArray(formData.symptoms)
        ? formData.symptoms.filter((s): s is number => typeof s === "number")
        : [],
      failed_remark: formData.failed_remark ?? undefined,
    },
  });

  // Watch form changes and save to Zustand store
  useEffect(() => {
    const subscription = form.watch((value) => {
      // Ensure symptoms array is properly typed
      const formDataToSave = {
        ...value,
        symptoms: Array.isArray(value?.symptoms)
          ? value.symptoms.filter((s): s is number => typeof s === "number")
          : [],
      };
      setFormData(formDataToSave);
    });

    return () => subscription.unsubscribe();
  }, [form, setFormData]);

  const confirmMe = form.handleSubmit((data) => {
    // Separate patient info from triage data
    const patientInfo: PatientInfoFormData = {
      reg_id: 0, // This will be set in the page hook
      firstname: data.firstname,
      middlename: data.middlename,
      lastname: data.lastname,
      extensionname: data.extensionname,
      birthdate: data.birthdate,
      sex: data.sex!,
      mobile_number: data.mobile_number,
      chief_complaint: data.chief_complaint,
    };

    const triageData: InitialTriageFormData = {
      start_time: data.start_time,
      patient_type: data.patient_type,
      preferred_clinic: data.preferred_clinic,
      preferred_service: data.preferred_service,
      is_new: data.is_new,
      traveled_location: data.traveled_location,
      symptoms: data.symptoms || [],
      failed_remark: data.failed_remark,
    };

    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: "Confirm Patient Details",
      description:
        "Are you sure all the patient details are correct? This action will save the information permanently.",
      confirmButton: "Confirm",
      confirmFunc: () => {
        onSubmit({ patientInfo, triageData });
      },
    });
  });
  const isLoading =
    getPatientTypes?.isLoading ||
    getServices?.isLoading ||
    getSymptoms?.isLoading;

  return {
    // getPatientStatus,
    getPatientTypes,
    isLoading,
    getServices,
    getSymptoms,
    filteredServices,
    filteredClinics,
    setSelectedClinic,
    form,
    confirmMe,
    getSymptomsFromST,
    clearFormData,
  };
}
