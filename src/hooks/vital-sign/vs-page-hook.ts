import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { TicketProps } from "@/components/card/new-queue-preview";
import { useVitalSignServing } from "@/lib/store/serving/useVitalSignServing";
import { vsDone } from "@/lib/server/actions/vs-cl-transfer";
import { updateQueueStatusById } from "@/lib/server/queue/queueStatus";

export const useVitalSignStep2Hook = () => {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [dialogDetails, setDialogDetails] = useState<ConfirmDialogT | null>(
    null
  );
  const [successModalDetails, setSuccessModalDetails] =
    useState<TicketProps | null>(null);
  const servingItem = useVitalSignServing((s) => s.serving);
  const resetServingItem = useVitalSignServing((s) => s.resetData);
  useEffect(() => {
    if (!servingItem && !successModalDetails) {
      router.replace("/queue/vital-signs");
    }
  }, [router, servingItem, successModalDetails]);

  const handleConfirm = () => {
    setDialogDetails({
      confirmOpen: confirmation,
      confirmType: "default",
      setConfirmOpen: setConfirmation,
      title: "Are you sure you want to proceed?",
      description:
        "The patient has completed the vital signs assessment and will now appear in the clinic queue.",
      confirmButton: "Finish",
      confirmFunc: handleSubmit,
    });
    setConfirmation(true);
  };
  const handleSubmit = async () => {
    if (!servingItem) {
      toast.error("No patient marked as serving.");
      return;
    }
    const res = await vsDone(servingItem);
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    setSuccessModalDetails({
      id: res?.data?.[0]?.id,
      ref_id: res?.ref_id,
      ticketNumber: res?.queue_data?.[0]?.queue_code ?? servingItem?.queue_code ?? "",
      serviceName: "Clinics",
      date: servingItem.date,
    });
    resetServingItem();
    setConfirmation(false);
    toast.success("Success");
  };

  const skipFunc = async () => {
    setLoading(true);
    setConfirmation(false);
    if (servingItem?.registration) {
      const updateToSkip = await updateQueueStatusById(
        Number(servingItem?.id),
        "skipped"
      );
      if (updateToSkip?.error) {
        toast.error(
          "There's a problem is skipping the patient " + updateToSkip.error
        );
      }
      toast.info("Patient tagged as OCW.");
      router.replace("/queue/vital-signs");
      resetServingItem();
    } else {
      toast.error("Not serving a patient");
    }
  };
  const skipPatient = () => {
    setDialogDetails?.({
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
    resetServingItem();
    router.replace("/queue/vital-signs");
  };

  return {
    confirmation,
    setConfirmation,
    dialogDetails,
    setDialogDetails,
    handleConfirm,
    handleSubmit,
    skipPatient,
    successModalDetails,
    resetServingItem,
    restart,
    loading,
  };
};
