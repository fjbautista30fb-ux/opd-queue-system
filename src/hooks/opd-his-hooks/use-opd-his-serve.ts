import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ActiveUser } from "../use-active-user";
import { updateQueueStatusById } from "@/lib/server/queue/queueStatus";

type UseOpdHisServeProps = {
  queueItems: QueueItem[];
  triageData?: { triage_id: number; triage_name: string };
  useStore: () => {
    serving: QueueItem | null;
    setServing: (data: QueueItem & { start_time: string }) => void;
    resetData: () => void;
  };
  user: ActiveUser;
};

export default function useOpdHisServe({
  queueItems,
  triageData,
  useStore,
  user,
}: UseOpdHisServeProps) {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  const time = getFormattedDatePH().split(" ")[1];

  // Get the store functions
  const store = useStore();
  const { setServing } = store;

  // Get waiting items
  const waitingItems = queueItems.filter((q) => {
    return q.status === "waiting" && q.triage === triageData?.triage_id;
  });

  const skippedItems = queueItems.filter((q) => {
    return q.status === "skipped" && q.triage === triageData?.triage_id;
  });

  const nextWaitingItem = waitingItems[0];
  const nextSkippedItem = skippedItems[0];
  const nextItem = nextWaitingItem ?? nextSkippedItem;

  const currentServing = queueItems.find(
    (q) =>
      q.status === "serving" &&
      q.triage === triageData?.triage_id &&
      q.served_by === user?.id
  );

  const handleServeNext = async () => {
    if (loading || !nextItem) return;

    setLoading(true);
    try {
      // Update the next item to serving status
      const updateServing = await updateQueueStatusById(
        Number(nextItem.id),
        "serving"
      );

      if (updateServing.error) {
        toast.error("Failed to serve patient");
        return;
      }

      // Set the serving item in store
      setServing({ ...nextItem, start_time: time });
      
      // Navigate directly to step 2
      router.push("/queue/opd-his/2");
      
      toast.success(`Now serving ${nextItem.queue_code}`);
    } catch (error) {
      console.error("Error serving patient:", error);
      toast.error("Failed to serve patient");
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    confirmation,
    setConfirmation,
    nextItem,
    currentServing,
    handleServeNext,
  };
} 