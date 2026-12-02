"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { NewQueuePreview } from "@/components/card/new-queue-preview";
import { InitialTriageForm } from "@/components/form/initial-triage-form";
import PageLoading from "@/components/loading/page-loading";
import { Button } from "@/components/ui/button";
import { useInitialTriageStep3Hook } from "@/hooks/inital-triage-hooks/it-page-hook";
import { useFormPersistence } from "@/lib/store/form/useFormPersistence";
import { X } from "lucide-react";

export default function QueueInitialTriageStep3() {
  // Get clearFormData function from the form persistence store
  const clearFormData = useFormPersistence((state) => state.clearFormData);

  const {
    confirmation,
    setConfirmation,
    dialogDetails,
    addMutation,
    handleConfirm,
    handleSubmit,
    skipPatient,
    successModalDetails,
    restart,
    loading,
    isRedirecting,
  } = useInitialTriageStep3Hook(clearFormData);

  // Show loading if redirecting to prevent visual jumps
  if (isRedirecting) {
    return (
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2 h-full">
        <PageLoading text="Redirecting..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2 h-full">
      {!successModalDetails && (
        <div className="space-y-2">
          <Button variant="outline" onClick={skipPatient} disabled={loading}>
            <X /> Skip Patient
          </Button>
          <h3 className="text-2xl md:text-4xl font-bold text-foreground">
            Initial Triage Form
          </h3>
          <p className="text-muted-foreground">
            Fill this form to generate queue for final triage.
          </p>
        </div>
      )}

      {loading ? (
        <PageLoading
          text={addMutation.isPending ? "Submitting..." : "Preparing..."}
        />
      ) : successModalDetails ? (
        <NewQueuePreview
          ticketProps={successModalDetails}
          newPatientFunc={restart}
        />
      ) : (
        <InitialTriageForm onConfirm={handleConfirm} onSubmit={handleSubmit} />
      )}

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType={dialogDetails?.confirmType}
        setConfirmOpen={setConfirmation}
        title={dialogDetails?.title}
        description={dialogDetails?.description}
        confirmButton={dialogDetails?.confirmButton}
        confirmFunc={dialogDetails?.confirmFunc}
      />
    </div>
  );
}
