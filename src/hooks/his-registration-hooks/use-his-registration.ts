import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import submitHisRegistration, { HisRegistrationForm } from "@/lib/server/queue/his-registration-submit";
import { useServingOpdHisQueueStore } from "@/lib/store/serving/useOpdHisServing";
import { HisDataFormData } from "@/schema/his-data-schema";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { TicketProps } from "@/components/card/new-queue-preview";
import { updateQueueStatusById } from "@/lib/server/queue/queueStatus";

export const useHisRegistrationHook = (clearFormData?: () => void) => {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  const [dialogDetails, setDialogDetails] = useState<ConfirmDialogT | null>(
    null
  );
  const [successModalDetails, setSuccessModalDetails] =
    useState<TicketProps | null>(null);
  const servingItem = useServingOpdHisQueueStore((s) => s.serving);
  const resetServingItem = useServingOpdHisQueueStore((s) => s.resetData);

  // Improved navigation logic with debouncing
  const handleRedirect = useCallback(() => {
    if (!isRedirecting && !servingItem && !successModalDetails) {
      setIsRedirecting(true);
      // Add a small delay to prevent rapid navigation
      setTimeout(() => {
        router.replace("/queue/opd-his/1");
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
    mutationFn: (data: HisRegistrationForm) => submitHisRegistration(data, servingItem),
    onSuccess: (res) => {
      setConfirmation(false);

      // Clear stored form data on successful submission
      clearFormData?.();

      toast.success(`HIS registration completed successfully!`);
      setSuccessModalDetails({
        id: res.newQueue.id,
        ref_id: res.ref_id,
        ticketNumber: res.newQueue.queue_code,
        serviceName: "Vital Signs",
        date: res.newQueue.date,
      });
      // Don't reset serving item immediately when showing success modal
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error("Something went wrong! " + message);
      setLoading(false);
    },
  });

  const handleConfirm = (details: ConfirmDialogT) => {
    setDialogDetails(details);
    setConfirmation(true);
  };

  const handleSubmit = (data: HisDataFormData) => {
    if (!servingItem) {
      toast.error("Error: No serving!");
      return;
    }

    const modifiedData = {
      ...data,
      reg_id: servingItem.registration ?? 0,
    };

    addMutation.mutate(modifiedData);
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
          router.replace("/queue/opd-his/1");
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
      router.replace("/queue/opd-his/1");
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