"use client";

import { Button } from "@/components/ui/button";
import {
  LucideGalleryHorizontalEnd,
} from "lucide-react";
import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { useOpdHisQueueStore } from "@/lib/store/queue/useOpdHisQueueListStore";
import useOpdHisServe from "@/hooks/opd-his-hooks/use-opd-his-serve";
import { useServingOpdHisQueueStore } from "@/lib/store/serving/useOpdHisServing";
import { ActiveUser, useQueryActiveSession } from "@/hooks/use-active-user";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import PageLoading from "@/components/loading/page-loading";
import PatientReviewForm from "../final-triaging/patient-review-form";

export default function QueueOpdHisStep1() {
  const triage = useTriageStore((state) => state.data);
  const queueItems = useOpdHisQueueStore((state) => state.queue);
  const { user } = useQueryActiveSession();
  const {
    confirmation,
    nextItem,
    currentServing,
    setConfirmation,
    handleServeNext,
    loading,
  } = useOpdHisServe({
    queueItems,
    triageData: triage,
    useStore: useServingOpdHisQueueStore,
    user: user ?? ({} as ActiveUser),
  });

  return (
    <>
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2">
        <div className="space-y-3">
          <div className="space-y-2">
            <h3 className="text-2xl md:text-4xl font-bold text-foreground">
              HIS Registration
            </h3>
            <p className="text-muted-foreground">
              Click the button below to start serving the next patient for HIS validation.
            </p>
            <p className="text-sm text-blue-600 font-medium">
              Note: Patients will wait at VS waiting area while you validate their records.
            </p>
          </div>

          <Button
            className="bg-primary hover:bg-primary/90 text-white font-medium w-full h-16 text-lg disabled:opacity-50 cursor-pointer"
            size="lg"
            onClick={handleServeNext}
            disabled={loading || !nextItem}
          >
            {!loading ? (
              <>
                Serve Next & Proceed to Form
                <LucideGalleryHorizontalEnd className="h-5 w-5 ml-2" />
              </>
            ) : (
              <PageLoading text="Preparing..." />
            )}
          </Button>

          {/* Patient Review Form - Inline */}
          {currentServing && (
            <div className="mt-6">
              <PatientReviewForm
                currentServing={currentServing}
                loading={loading}
              />
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType="default"
        setConfirmOpen={setConfirmation}
        title="Confirm Serve Patient"
        description="Are you sure you want to serve this patient for HIS validation?"
        confirmButton="Serve Patient"
        confirmFunc={handleServeNext}
      />
    </>
  );
} 