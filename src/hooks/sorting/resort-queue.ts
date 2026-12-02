import { sortQueue } from "@/lib/helper/insertSort";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";

export function rebuiltQueue(fetchedQueue: QueueItem[]): QueueItem[] {
  // Use sortQueue instead of insertPatient to handle SW alternation properly
  return sortQueue(fetchedQueue);
}
