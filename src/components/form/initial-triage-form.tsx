"use client";

import { Form } from "@/components/ui/form";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { InitialTriageFormData } from "@/schema/initial-triage-schema";
import { PatientInfoFormData } from "@/schema/patient-info-schema";
import useInitialFormHook from "@/hooks/inital-triage-hooks/it-form-hook";
import { useFormPersistence } from "@/lib/store/form/useFormPersistence";
import PageLoading from "../loading/page-loading";
import { useState } from "react";

// Import the new components
import { PatientInfoSection } from "./initial-triage-form/patient-info-section";
import { TriageInfoSection } from "./initial-triage-form/triage-info-section";
import { SecuritySection } from "./initial-triage-form/security-section";
import { FormActions } from "./initial-triage-form/form-actions";
import { StoredDataIndicator } from "./initial-triage-form/stored-data-indicator";

export type ITFProps = {
  onSubmit: (data: {
    patientInfo: PatientInfoFormData;
    triageData: InitialTriageFormData;
  }) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function InitialTriageForm({ onConfirm, onSubmit }: ITFProps) {
  const [isPassed, setIsPassed] = useState<boolean>(true);
  const {
    getPatientTypes,
    filteredServices,
    setSelectedClinic,
    isLoading,
    filteredClinics,
    form,
    confirmMe,
    getSymptomsFromST,
  } = useInitialFormHook(onSubmit, onConfirm);

  // Check if there's stored form data and get clear function
  const hasStoredData = useFormPersistence((state) => state.hasStoredData());
  const clearFormData = useFormPersistence((state) => state.clearFormData);

  if (isLoading) return <PageLoading text="Form Loading..." />;

  return (
    <Form {...form}>
      <form onSubmit={confirmMe} className="space-y-5">
        {/* Stored Data Indicator */}
        <StoredDataIndicator hasStoredData={hasStoredData} />

        {/* Patient Information Section */}
        <PatientInfoSection form={form} />

        <hr />

        {/* Triage Information Section */}
        <TriageInfoSection
          form={form}
          getPatientTypes={getPatientTypes}
          filteredClinics={filteredClinics}
          filteredServices={filteredServices}
          getSymptomsFromST={getSymptomsFromST}
          setSelectedClinic={setSelectedClinic}
        />

        <hr />

        {/* Security Section */}
        <SecuritySection
          form={form}
          isPassed={isPassed}
          setIsPassed={setIsPassed}
        />

        {/* Form Actions */}
        <FormActions
          form={form}
          hasStoredData={hasStoredData}
          clearFormData={clearFormData}
        />
      </form>
    </Form>
  );
}
