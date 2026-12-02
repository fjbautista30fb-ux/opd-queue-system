"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { Button } from "@/components/ui/button";
import { updateQueueStatusById } from "@/lib/server/queue/queueStatus";
import { useServingFinalQueueStore } from "@/lib/store/serving/useFinalServing";
import { createClient } from "@/utils/supabase/client";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import PageLoading from "@/components/loading/page-loading";

export default function QueueFinalTriageStep3() {
  const router = useRouter();
  const [eligible, setEligible] = useState<boolean>(false);
  const [confirmation, setConfirmation] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  const serving = useServingFinalQueueStore((s) => s.serving);
  const resetServing = useServingFinalQueueStore((s) => s.resetData);

  // Improved navigation logic with debouncing
  const handleRedirect = useCallback(() => {
    if (!isRedirecting && !serving) {
      setIsRedirecting(true);
      setTimeout(() => {
        router.replace("/queue/final-triage/1");
      }, 100);
    }
  }, [router, serving, isRedirecting]);

  useEffect(() => {
    handleRedirect();
  }, [handleRedirect]);

  // Reset redirecting state when serving changes
  useEffect(() => {
    if (serving) {
      setIsRedirecting(false);
    }
  }, [serving]);

  const handleNext = () => {
    if (loading) return;

    if (!eligible) {
      // Add a small delay to prevent visual jumps
      setTimeout(() => {
        router.replace("/queue/final-triage/3");
      }, 100);
      return;
    } else {
      setConfirmation(true);
    }
  };

  const handleEnd = async () => {
    if (loading) return;

    setLoading(true);
    const supabase = createClient();
    if (!serving) {
      toast.error("No serving");
      setLoading(false);
      return;
    }

    try {
      const [updateTable, registrationResult] = await Promise.all([
        updateQueueStatusById(Number(serving?.id), "done"),
        supabase
          .from("registration")
          .update({ status: "Terminated" })
          .eq("id", serving.registration),
      ]);

      if (!updateTable?.success || registrationResult?.error) {
        toast.error("Something went wrong!");
        setLoading(false);
        return;
      }

      toast.success("Success!");
      setConfirmation(false);
      // Delay navigation to allow toast to be visible
      setTimeout(() => {
        resetServing();
        router.replace("/queue/final-triage/1");
      }, 1000);
    } catch (error) {
      console.error("Error ending queue:", error);
      toast.error("Failed to end queue");
      setLoading(false);
    }
  };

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
      <div className="space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          PhilHealth Konsulta Eligible?
        </h1>
        <p className="text-xl text-muted-foreground">
          If yes, Proceed to Konsulta registration
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <Button
          variant={eligible ? "default" : "outline"}
          size="lg"
          className={`md:w-1/2 sm:w-full h-16 text-lg font-medium transition-all duration-200 px-10 ${
            eligible
              ? "bg-primary text-primary-foreground shadow-lg scale-101"
              : "border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5"
          }`}
          onClick={() => setEligible(true)}
          disabled={loading}
        >
          Yes
        </Button>
        <Button
          variant={!eligible ? "default" : "outline"}
          size="lg"
          className={`md:w-1/2 sm:w-full h-16 text-lg font-medium transition-all duration-200 px-10 ${
            !eligible
              ? "bg-primary text-primary-foreground shadow-lg scale-101"
              : "border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5"
          }`}
          onClick={() => setEligible(false)}
          disabled={loading}
        >
          No
        </Button>
      </div>

      <div className="flex justify-end pt-12 my-auto">
        {loading ? (
          <PageLoading text="Processing..." />
        ) : (
          <Button
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 h-12 text-lg disabled:opacity-50"
            size="lg"
            onClick={handleNext}
            disabled={loading}
          >
            {eligible ? (
              "End Queue"
            ) : (
              <>
                Next
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
        )}
      </div>

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType="default"
        setConfirmOpen={setConfirmation}
        title="Are you sure"
        description="Are you sure you want to assign this patient for Konsulta registration? Once confirmed, the patient's queue will be completed."
        confirmButton="Confirm"
        confirmFunc={handleEnd}
      />
    </div>
  );
}
