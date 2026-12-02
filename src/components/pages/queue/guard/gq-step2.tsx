"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Book, LucideGalleryHorizontalEnd } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAllTriage } from "@/lib/server/triage";
// import { Skeleton } from "@/components/ui/skeleton";
import { insertQueueItem } from "@/lib/server/queue/entranceQueue";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import PageLoading from "@/components/loading/page-loading";
import {
  NewQueuePreview,
  TicketProps,
} from "@/components/card/new-queue-preview";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";

export default function QueueGuardStep2() {
  const currentTriage = useTriageStore((state) => state.data);
  const [successModalDetails, setSuccessModalDetails] =
    useState<TicketProps | null>(null);
  const [selectedAT, setSelectedAT] = useState<string>("");

  const { data: triage, isLoading } = useQuery({
    queryKey: ["triage", "form"],
    staleTime: Infinity,
    queryFn: getAllTriage,
  });

  const [confirmation, setConfirmation] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState(false);
  const handleGenerate = async () => {
    setConfirmation(false);
    setSubmitting(true);

    const res = await insertQueueItem(currentTriage.triage_id, selectedAT);
    if (res.success) {
      toast.success("Queue generated successfully!");
      setSuccessModalDetails({
        id: res.newQueue.id,
        ref_id: res.ref_id,
        ticketNumber: res.newQueue.queue_code,
        serviceName: "Initial Triage",
        date: res.newQueue.date,
      });
      setSelectedAT("");
    } else {
      toast.error("Something went wrong while generating the queue.");
    }
    setSubmitting(false);
  };

  const resetServingItem = () => {
    setSuccessModalDetails(null);
  };

  if (isLoading) return <PageLoading text="Loading triage..." />;

  return (
    <>
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2">
        {!successModalDetails && (
          <div className="space-y-0">
            <h3 className="text-xl md:text-2xl font-bold text-foreground">
              Generate a Queue
            </h3>
            <p className="text-muted-foreground">
              Select an appointment type to generate queue for a new patient.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {successModalDetails ? (
            <NewQueuePreview
              ticketProps={successModalDetails}
              newPatientFunc={() => resetServingItem()}
              doneBtn="Generate"
            />
          ) : (
            <>
              <Button
                variant={selectedAT === "Walk In" ? "default" : "outline"}
                size="lg"
                className={`h-16 text-lg font-medium transition-all duration-200 ${
                  selectedAT === "Walk In"
                    ? "bg-primary text-primary-foreground shadow-lg scale-105"
                    : "border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                }`}
                onClick={() => setSelectedAT("Walk In")}
              >
                <Book className="me-3" /> Walk In
              </Button>
              <Button
                variant={selectedAT === "Online" ? "default" : "outline"}
                size="lg"
                className={`h-16 text-lg font-medium transition-all duration-200 ${
                  selectedAT === "Online"
                    ? "bg-primary text-primary-foreground shadow-lg scale-105"
                    : "border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                }`}
                onClick={() => setSelectedAT("Online")}
              >
                <Book className="me-3" /> Online
              </Button>
            </>
          )}
        </div>

        {!successModalDetails && selectedAT && (
          <>
            <div className="flex justify-end pt-12">
              <Button
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 h-12 text-lg disabled:opacity-50"
                size="lg"
                disabled={!triage || submitting || !selectedAT}
                onClick={() => setConfirmation(true)}
              >
                {submitting ? (
                  <span className="animate-pulse">Generating...</span>
                ) : (
                  "Generate Queue"
                )}
                <LucideGalleryHorizontalEnd className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType="default"
        setConfirmOpen={setConfirmation}
        title="Confirm Queue Generation"
        description="Are you sure you want to generate a queue for the selected triage?"
        confirmButton="Yes, Generate"
        confirmFunc={handleGenerate}
      />
    </>
  );
}
