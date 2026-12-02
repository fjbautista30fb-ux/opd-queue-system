import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import submitITForm, { ITForm } from "@/lib/server/queue/initial-triage-submit";
import { useServingQueueStore } from "@/lib/store/serving/useInitialServing";
import { InitialTriageFormData } from "@/schema/initial-triage-schema";
import { PatientInfoFormData } from "@/schema/patient-info-schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { TicketProps } from "@/components/card/new-queue-preview";
import { getAllStSymptomOption } from "./form-get-functions";
import { updateQueueStatusById } from "@/lib/server/queue/queueStatus";

export const useInitialTriageStep3Hook = (clearFormData?: () => void) => {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  const [dialogDetails, setDialogDetails] = useState<ConfirmDialogT | null>(
    null
  );
  const [successModalDetails, setSuccessModalDetails] =
    useState<TicketProps | null>(null);
  const servingItem = useServingQueueStore((s) => s.serving);
  const resetServingItem = useServingQueueStore((s) => s.resetData);

  const { data: getSymptoms } = useQuery({
    queryKey: ["st-symptoms", "form"],
    queryFn: getAllStSymptomOption,
  });

  // Improved navigation logic with debouncing
  const handleRedirect = useCallback(() => {
    if (!isRedirecting && !servingItem && !successModalDetails) {
      setIsRedirecting(true);
      // Add a small delay to prevent rapid navigation
      setTimeout(() => {
        router.replace("/queue/initial-triage/1");
      }, 100);
    }
  }, [router, servingItem, successModalDetails, isRedirecting]);

  useEffect(() => {
    handleRedirect();
  }, [handleRedirect]);

  // Reset redirecting state when serving item changes
  useEffect(() => {
    if (servingItem) {
      setIsRedirecting(false);
    }
  }, [servingItem]);

  const addMutation = useMutation({
    mutationFn: ({
      isFastLane,
      patientInfo,
      triageData,
    }: {
      isFastLane: boolean;
      patientInfo: PatientInfoFormData;
      triageData: ITForm;
    }) => submitITForm({ patientInfo, triageData }, servingItem, isFastLane),
    onSuccess: (res) => {
      setConfirmation(false);

      // Clear stored form data on successful submission
      clearFormData?.();

      if (res.ended) {
        toast.success(`Patient processed successfully! Queue completed.`);
        // Delay the reset to allow toast to be visible
        setTimeout(() => {
          resetServingItem();
          router.replace("/queue/initial-triage/1");
        }, 1500);
      } else {
        toast.success(`Success!`);
        setSuccessModalDetails({
          id: res.newQueue.id,
          ref_id: res.ref_id,
          ticketNumber: res.newQueue.queue_code,
          serviceName: "Final Triage",
          date: res.newQueue.date,
        });
        // Don't reset serving item immediately when showing success modal
      }
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error("Something went wrong!" + message);
      setLoading(false);
    },
  });

  const handleConfirm = (details: ConfirmDialogT) => {
    setDialogDetails(details);
    setConfirmation(true);
  };

  const handleSubmit = async (data: {
    patientInfo: PatientInfoFormData;
    triageData: InitialTriageFormData;
  }) => {
    if (!servingItem) {
      toast.error("Error: No serving!");
      return;
    }

    // Set the reg_id for patient info
    const patientInfoWithRegId = {
      ...data.patientInfo,
      reg_id: servingItem.registration ?? 0,
    };

    const modifiedTriageData = {
      ...data.triageData,
      symptoms: data.triageData.symptoms ?? [],
      reg_id: servingItem.registration ?? 0,
      is_new: data.triageData.is_new ?? false,
      start_time: servingItem.start_time ?? "00:00:00",
      traveled_location: data.triageData.traveled_location ?? "N/A",
      failed_remark: data.triageData.failed_remark ?? "N/A",
    };

    let isFastLane = false;
    if (
      Array.isArray(getSymptoms) &&
      getSymptoms.length > 0 &&
      Array.isArray(modifiedTriageData.symptoms)
    ) {
      // Early rejection: if modifiedData is smaller than the first set, can't be a match
      const firstSet = getSymptoms[0].st_symptom;
      if (modifiedTriageData.symptoms.length < firstSet.length) {
        isFastLane = false;
      } else {
        isFastLane = getSymptoms.some((gs) => {
          const subset = gs.st_symptom;

          return (
            subset.length > 0 &&
            subset.every((item: { id: number }) =>
              modifiedTriageData.symptoms.includes(item.id)
            )
          );
        });
      }
    }

    // Save both patient info and triage data in parallel
    addMutation.mutate({
      patientInfo: patientInfoWithRegId,
      triageData: modifiedTriageData,
      isFastLane,
    });

    setConfirmation(false);
  };

  const skipFunc = async () => {
    setLoading(true);
    setConfirmation(false);
    if (servingItem?.registration) {
      try {
        const updateToSkip = await updateQueueStatusById(
          Number(servingItem?.id),
          "skipped"
        );
        if (updateToSkip?.error) {
          toast.error(
            "There's a problem is skipping the patient " + updateToSkip.error
          );
          setLoading(false);
          return;
        }
        clearFormData?.();
        toast.info("Patient tagged as OCW.");
        // Delay navigation to allow toast to be visible
        resetServingItem();
        setTimeout(() => {
          router.replace("/queue/initial-triage/1");
        }, 1000);
      } catch {
        toast.error("Failed to skip patient");
        setLoading(false);
      }
    } else {
      toast.error("Not serving a patient");
      setLoading(false);
    }
  };

  const skipPatient = () => {
    setDialogDetails({
      confirmOpen: true,
      confirmType: "destructive",
      title: "Skip this patient?",
      description: "Are you sure you want to skip this patient?",
      confirmButton: "Skip Patient",
      confirmFunc: skipFunc,
    });
    setConfirmation(true);
  };

  const restart = () => {
    setSuccessModalDetails(null);
    resetServingItem();
    // Add a small delay to prevent visual jumps
    setTimeout(() => {
      router.replace("/queue/initial-triage/1");
    }, 100);
  };

  return {
    confirmation,
    setConfirmation,
    dialogDetails,
    setDialogDetails,
    addMutation,
    handleConfirm,
    handleSubmit,
    skipPatient,
    successModalDetails,
    resetServingItem,
    restart,
    loading: loading || addMutation.isPending,
    isRedirecting,
  };
};
