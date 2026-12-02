"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { NewQueuePreview } from "@/components/card/new-queue-preview";
import { FinalTriageForm } from "@/components/form/final-triage-form";
import PageLoading from "@/components/loading/page-loading";
import { Button } from "@/components/ui/button";
import { useFinalTriageStep4Hook } from "@/hooks/final-triage-hooks/ft-page-hook";
import { ArrowLeft, X } from "lucide-react";

export default function QueueFinalTriageStep4() {
  const {
    confirmation,
    setConfirmation,
    dialogDetails,
    addMutation,
    handleConfirm,
    handleSubmit,
    skipPatient,
    onBack,
    successModalDetails,
    restart,
    loading,
    isRedirecting,
  } = useFinalTriageStep4Hook();

  // Show loading if redirecting to prevent visual jumps
  if (isRedirecting) {
    return (
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-12 bg-background col-span-2 h-full">
        <PageLoading text="Redirecting..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-12 bg-background col-span-2 h-full">
      {!successModalDetails && (
        <div className="space-y-2">
          <div className="space-x-2">
            <Button variant="ghost" onClick={onBack} disabled={loading}>
              <ArrowLeft /> Back
            </Button>
            <Button variant="outline" onClick={skipPatient} disabled={loading}>
              <X /> Skip Patient
            </Button>
          </div>

          <h3 className="text-2xl md:text-4xl font-bold text-foreground">
            Final Triage Form
          </h3>
          <p className="text-muted-foreground">
            Fill this form to generate queue for Vital signs.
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
        <FinalTriageForm onConfirm={handleConfirm} onSubmit={handleSubmit} />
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
