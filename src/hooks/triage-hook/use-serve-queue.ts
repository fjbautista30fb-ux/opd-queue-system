// useServeQueue.ts
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { queueAnnouncer } from "@/lib/helper/text-to-speech";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ActiveUser } from "../use-active-user";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import {
  updateQueueStatusById,
} from "@/lib/server/queue/queueStatus";
import { useServingClinicStore } from "@/lib/store/others/servingClinic"

type UseServeQueueProps = {
  queueItems: QueueItem[];
  triageData?: { triage_id: number; triage_name: string };
  queueStep: QueueStepsT;
  baseRoute: string;
  useStore: () => {
    serving: QueueItem | null;
    setServing: (data: QueueItem & { start_time: string }) => void;
    resetData: () => void;
  };
  user: ActiveUser;
  queueFilter?: "all" | "regular" | "priority";
};

export default function useServeQueue({
  queueItems,
  triageData,
  queueStep,
  baseRoute,
  useStore,
  user,
  queueFilter = "all",
}: UseServeQueueProps) {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [callCount, setCallCount] = useState<number>(0);
  const { servingClinic } = useServingClinicStore();

  const time = getFormattedDatePH().split(" ")[1];

  // Helper function to filter queue items based on priority type
  const filterQueueByType = (items: QueueItem[]) => {
    if (queueFilter === "all") return items;

    return items.filter((item) => {
      const prefix = item.queue_code.split("-")[1]; // Extract prefix from queue code

      if (queueFilter === "regular") {
        return prefix === "RG";
      } else if (queueFilter === "priority") {
        return ["OA", "FL", "PR", "SW"].includes(prefix);
      }

      return true;
    });
  };

  // Get filtered waiting items
  const filteredWaitingItems = filterQueueByType(
    queueItems.filter((q) => {
      // Debug logging
      console.log('Filtering queue item:', q.queue_code, 'servingClinic:', servingClinic);
      
      if (
        servingClinic &&
        (queueStep === "clinic" || queueStep === "vital-sign")
      ) {
        const hasClinicCode = servingClinic?.clinic_code !== undefined;
        const hasServiceCode = servingClinic?.service_code !== undefined;
        
        console.log('Has clinic code:', hasClinicCode, 'Has service code:', hasServiceCode);
        console.log('Clinic code:', servingClinic.clinic_code, 'Service code:', servingClinic.service_code);
        
        // For doctors, filter by both clinic and service codes combined
        if (hasClinicCode && hasServiceCode && servingClinic.clinic_code && servingClinic.service_code) {
          const combinedCode = servingClinic.clinic_code + servingClinic.service_code;
          console.log('Combined code:', combinedCode, 'Queue code includes:', q.queue_code.includes(combinedCode));
          return (
            q.status === "waiting" &&
            q.triage === triageData?.triage_id &&
            q.queue_code.includes(combinedCode)
          );
        }
        // Fallback to clinic code only if no service code
        else if (hasClinicCode && servingClinic.clinic_code) {
          console.log('Using clinic code only:', servingClinic.clinic_code, 'Queue code includes:', q.queue_code.includes(servingClinic.clinic_code));
          return (
            q.status === "waiting" &&
            q.triage === triageData?.triage_id &&
            q.queue_code.includes(servingClinic.clinic_code)
          );
        }
      }
      console.log('No servingClinic or not clinic step, showing all for triage');
      return q.status === "waiting" && q.triage === triageData?.triage_id;
    })
  );

  const nextWaitingItem = filteredWaitingItems[0]; // Get the first filtered item
  const nextSkippedItem = queueItems.find((q) => {
    if (servingClinic && (queueStep === "clinic" || queueStep === "vital-sign")) {
      const hasClinicCode = servingClinic?.clinic_code !== undefined;
      const hasServiceCode = servingClinic?.service_code !== undefined;
      
      // For doctors, filter by both clinic and service codes combined
      if (hasClinicCode && hasServiceCode && servingClinic.clinic_code && servingClinic.service_code) {
        const combinedCode = servingClinic.clinic_code + servingClinic.service_code;
        return (
          q.status === "skipped" &&
          q.triage === triageData?.triage_id &&
          q.queue_code.includes(combinedCode)
        );
      }
      // Fallback to clinic code only if no service code
      else if (hasClinicCode && servingClinic.clinic_code) {
        return (
          q.status === "skipped" &&
          q.triage === triageData?.triage_id &&
          q.queue_code.includes(servingClinic.clinic_code)
        );
      }
    }
    return q.status === "skipped" && q.triage === triageData?.triage_id;
  });
  const currentServing = queueItems.find(
    (q) =>
      q.status === "serving" &&
      q.triage === triageData?.triage_id &&
      q.served_by === user?.id
  );

  const { serving: activeServingStore, setServing, resetData } = useStore();

  // Improved navigation with debouncing
  const navigateToStep = useCallback(
    (step: string) => {
      if (!isNavigating) {
        setIsNavigating(true);
        // Cancel any ongoing voice announcements
        queueAnnouncer.cancelAnnouncement();
        setTimeout(() => {
          router.replace(`${baseRoute}/${step}`);
          setIsNavigating(false);
        }, 100);
      }
    },
    [router, baseRoute, isNavigating]
  );

  // Cleanup voice announcements on unmount
  useEffect(() => {
    return () => {
      queueAnnouncer.cancelAnnouncement();
    };
  }, []);

  const handleServeNext = async () => {
    if (loading || isNavigating) return;

    setLoading(true);
    
    // Get the latest available patient at the moment of clicking
    const latestWaitingItem = filterQueueByType(
      queueItems.filter((q) => {
        if (
          servingClinic &&
          (queueStep === "clinic" || queueStep === "vital-sign")
        ) {
          const hasClinicCode = servingClinic?.clinic_code !== undefined;
          const hasServiceCode = servingClinic?.service_code !== undefined;
          
          // For doctors, filter by both clinic and service codes combined
          if (hasClinicCode && hasServiceCode && servingClinic.clinic_code && servingClinic.service_code) {
            const combinedCode = servingClinic.clinic_code + servingClinic.service_code;
            return (
              q.status === "waiting" &&
              q.triage === triageData?.triage_id &&
              q.queue_code.includes(combinedCode)
            );
          }
          // Fallback to clinic code only if no service code
          else if (hasClinicCode && servingClinic.clinic_code) {
            return (
              q.status === "waiting" &&
              q.triage === triageData?.triage_id &&
              q.queue_code.includes(servingClinic.clinic_code)
            );
          }
        }
        return q.status === "waiting" && q.triage === triageData?.triage_id;
      })
    )[0];

    const latestSkippedItem = queueItems.find((q) => {
      if (servingClinic && (queueStep === "clinic" || queueStep === "vital-sign")) {
        const hasClinicCode = servingClinic?.clinic_code !== undefined;
        const hasServiceCode = servingClinic?.service_code !== undefined;
        
        // For doctors, filter by both clinic and service codes combined
        if (hasClinicCode && hasServiceCode && servingClinic.clinic_code && servingClinic.service_code) {
          const combinedCode = servingClinic.clinic_code + servingClinic.service_code;
          return (
            q.status === "skipped" &&
            q.triage === triageData?.triage_id &&
            q.queue_code.includes(combinedCode)
          );
        }
        // Fallback to clinic code only if no service code
        else if (hasClinicCode && servingClinic.clinic_code) {
          return (
            q.status === "skipped" &&
            q.triage === triageData?.triage_id &&
            q.queue_code.includes(servingClinic.clinic_code)
          );
        }
      }
      return q.status === "skipped" && q.triage === triageData?.triage_id;
    });

    const nextItem = latestWaitingItem ?? latestSkippedItem;
    
    if (!nextItem) {
      toast.error("No patients in the queue.");
      setLoading(false);
      return;
    }

    try {
      // Update the next item to serving status
      const updateServing = await updateQueueStatusById(
        Number(nextItem.id),
        "serving"
      );

      if (updateServing.error) {
        toast.error("Cannot serve patient. Please reload and try again");
        setLoading(false);
        return;
      }

      // Set the serving item in store
      setServing({ ...nextItem, start_time: time });
      setIsCalling(true);
      setCallCount(0); // Reset call counter for new patient
      
      // Announce the queue code with voice
      if (queueAnnouncer.isSupported()) {
        queueAnnouncer.serveQueue(nextItem.queue_code);
      }
      
      toast.success(`Now serving ${nextItem.queue_code}`);
    } catch (error) {
      console.error("Error serving patient:", error);
      toast.error("Failed to serve patient");
    } finally {
      setLoading(false);
    }
  };

  const handleCallAgain = async () => {
    if (loading || isNavigating) return;

    // Check if we've already called 3 times
    if (callCount >= 3) {
      toast.error("Maximum call attempts reached. Please mark as no show or proceed.");
      return;
    }

    if (currentServing?.registration) {
      setLoading(true);
      try {
        // Increment call counter
        setCallCount(prev => prev + 1);
        
        // Only announce the queue code with voice - no database update needed
        if (queueAnnouncer.isSupported()) {
          queueAnnouncer.callQueue(currentServing.queue_code);
        }
        toast.success(`Calling ${currentServing.queue_code} again (${callCount + 1}/3)`);
      } catch (error) {
        console.error("Error calling patient again:", error);
        toast.error("Failed to call patient again");
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePatientAppeared = async () => {
    if (loading || isNavigating) return;

    if (currentServing?.registration) {
      setServing({ ...currentServing, start_time: time });
      // Navigate immediately without delay to prevent flickering
      setIsNavigating(true);
      queueAnnouncer.cancelAnnouncement();
      router.replace(`${baseRoute}/2`);
      // Reset states after navigation
      setIsCalling(false);
      setCallCount(0);
    }
  };

  const handleNoShow = async () => {
    if (loading || isNavigating) return;

    if (currentServing?.registration) {
      setLoading(true);
      try {
        // Update the current serving item to skipped status
        const updateSkipped = await updateQueueStatusById(
          Number(currentServing.id),
          "skipped"
        );

        if (updateSkipped.error) {
          toast.error("Failed to mark patient as no show");
        } else {
          toast.info(`Patient ${currentServing.queue_code} marked as no show`);
          resetData();
          setIsCalling(false);
          setCallCount(0); // Reset call counter when marking as no show
        }
      } catch (error) {
        console.error("Error marking patient as no show:", error);
        toast.error("Failed to mark patient as no show");
      } finally {
        setLoading(false);
      }
    }
  };

  const continueServe = () => {
    if (loading || isNavigating) return;

    if (currentServing && !activeServingStore) {
      setServing({ ...currentServing, start_time: String(time) });
    }
    navigateToStep("2");
  };

  return {
    loading: loading || isNavigating,
    triageData,
    queueItems,
    confirmation,
    setConfirmation,
    isCalling,
    callCount,
    nextWaitingItem: nextWaitingItem ?? nextSkippedItem,
    currentServing,
    handleServeNext,
    handleCallAgain,
    handlePatientAppeared,
    handleNoShow,
    continueServe,
    activeServingStore,
  };
}
