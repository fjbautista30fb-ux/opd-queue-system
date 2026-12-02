"use client";

import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  LucideGalleryHorizontalEnd,
  UserCheck,
  Phone,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { useFinalQueueStore } from "@/lib/store/queue/useFinalQueueListStore";
import useServeQueue from "@/hooks/triage-hook/use-serve-queue";
import { useServingFinalQueueStore } from "@/lib/store/serving/useFinalServing";
import { ActiveUser, useQueryActiveSession } from "@/hooks/use-active-user";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useQueueFilterStore } from "@/lib/store/others/useQueueFilter";
import PageLoading from "@/components/loading/page-loading";
import PatientReviewForm from "./patient-review-form";

export default function QueueFinalTriageStep2() {
  const triage = useTriageStore((state) => state.data);
  const queueItems = useFinalQueueStore((state) => state.queue);
  const { queueFilter } = useQueueFilterStore();
  const { user } = useQueryActiveSession();
  const {
    confirmation,
    isCalling,
    callCount,
    currentServing,
    setConfirmation,
    handleServeNext,
    handleCallAgain,
    handlePatientAppeared,
    handleNoShow,
    continueServe,
    loading,
  } = useServeQueue({
    queueItems,
    triageData: triage,
    queueStep: "final",
    baseRoute: "/queue/final-triage",
    useStore: useServingFinalQueueStore,
    user: user ?? ({} as ActiveUser),
    queueFilter,
  });

  return (
    <>
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-12 bg-background col-span-2">
        <div className="space-y-3">
          <div className="space-y-2">
            <h3 className="text-2xl md:text-4xl font-bold text-foreground">
              Final triage starting point
            </h3>
            <p className="text-muted-foreground">
              {isCalling 
                ? `Currently serving: ${currentServing?.queue_code || "N/A"}`
                : "Click the button below to start serving the next patient."
              }
            </p>
            {queueFilter !== "all" && (
              <p className="text-sm text-blue-600 font-medium">
                Filter:{" "}
                {queueFilter === "regular"
                  ? "Regular patients only"
                  : "Priority patients only"}
              </p>
            )}
          </div>

          {currentServing && !isCalling && (
            <Button
              variant="outline"
              size="lg"
              className="w-full h-16 text-lg cursor-pointer"
              onClick={continueServe}
              disabled={loading}
            >
              Continue Serving {`(${currentServing?.queue_code})`}{" "}
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          )}

          {loading ? (
            <PageLoading text="Updating..." />
                     ) : isCalling ? (
             // Three options when calling a patient
             <div className="space-y-4">
               <Button
                 variant="secondary"
                 size="lg"
                 className="w-full h-16 text-lg cursor-pointer bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
                 onClick={handleCallAgain}
                 disabled={loading || callCount >= 3}
               >
                 <Phone className="h-5 w-5 mr-2" />
                 Call Again ({currentServing?.queue_code}) {callCount > 0 && `(${callCount}/3)`}
               </Button>

               

               <Button
                 className="w-full h-16 text-lg cursor-pointer bg-green-600 hover:bg-green-700 text-white"
                 size="lg"
                 onClick={handlePatientAppeared}
                 disabled={loading}
               >
                 <UserCheck className="h-5 w-5 mr-2" />
                 Patient Appeared - Proceed
               </Button>

               <Button
                 variant="destructive"
                 size="lg"
                 className="w-full h-16 text-lg cursor-pointer"
                 onClick={handleNoShow}
                 disabled={loading}
               >
                 <X className="h-5 w-5 mr-2" />
                 No Show - Mark as Skipped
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
          ) : (
            // Serve Next button when not calling
            <Button
              className="bg-primary hover:bg-primary/90 text-white font-medium w-full h-16 text-lg disabled:opacity-50 cursor-pointer"
              size="lg"
              onClick={handleServeNext}
              disabled={loading}
            >
              {!loading ? (
                <>
                  Serve Next
                  <LucideGalleryHorizontalEnd className="h-5 w-5 ml-2" />
                </>
              ) : (
                <PageLoading text="Preparing..." />
              )}
            </Button>
          )}
        </div>
      </div>

             <ConfirmDialog
         confirmOpen={confirmation}
         confirmType="default"
         setConfirmOpen={setConfirmation}
         title="Confirm Serve Patient"
         description="Are you sure you want to serve this patient?"
         confirmButton="Serve Patient"
         confirmFunc={handleServeNext}
       />
     </>
   );
 }
