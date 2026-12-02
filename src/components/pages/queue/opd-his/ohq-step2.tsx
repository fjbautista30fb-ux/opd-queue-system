"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { NewQueuePreview } from "@/components/card/new-queue-preview";
import PageLoading from "@/components/loading/page-loading";
import { HisRegistrationForm } from "@/components/form/his-registration-form";
import { useHisRegistrationHook } from "@/hooks/his-registration-hooks/use-his-registration";
import { useServingOpdHisQueueStore } from "@/lib/store/serving/useOpdHisServing";

export default function QueueOpdHisStep2() {
  const servingItem = useServingOpdHisQueueStore((s) => s.serving);
  const {
    confirmation,
    setConfirmation,
    dialogDetails,
    handleSubmit,
    skipPatient,
    successModalDetails,
    restart,
    loading,
  } = useHisRegistrationHook();

  if (!servingItem) {
    return (
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2">
        <div className="text-center">
          <h3 className="text-2xl md:text-4xl font-bold text-foreground mb-4">
            No Patient Selected
          </h3>
          <p className="text-muted-foreground">
            Please go back to step 1 to serve a patient for HIS validation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2">
        {!loading ? (
          successModalDetails ? (
            <NewQueuePreview
              ticketProps={successModalDetails}
              newPatientFunc={restart}
            />
          ) : (
            <div className="flex flex-col items-center px-8 py-2 w-full md:px-16 md:p-4 space-y-8 bg-background col-span-2">
              <div className="w-full max-w-md">
                <div className="mb-6 text-center">
                  <h3 className="text-2xl md:text-4xl font-bold text-foreground mb-2">
                    HIS Registration
                  </h3>
                  <p className="text-muted-foreground">
                    Validating patient: {servingItem.queue_code}
                  </p>
                </div>

                <HisRegistrationForm
                  onSubmit={handleSubmit}
                  loading={loading}
                  regId={servingItem.registration || 0}
                />

                <div className="mt-6">
                  <button
                    onClick={skipPatient}
                    className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium py-3 rounded-2xl border-2 border-secondary transition-colors"
                  >
                    Skip Patient
                  </button>
                </div>
              </div>
            </div>
          )
        ) : (
          <PageLoading text="Processing..." />
        )}
      </div>

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType={dialogDetails?.confirmType}
        setConfirmOpen={setConfirmation}
        title={dialogDetails?.title}
        description={dialogDetails?.description}
        confirmButton={dialogDetails?.confirmButton}
        confirmFunc={dialogDetails?.confirmFunc}
      />
    </>
  );
} 