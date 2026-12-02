"use client";
import {
  QueueItem,
  useInitialQueueStore,
} from "@/lib/store/queue/useInitialQueueListStore";
import { useValidateOnlineStore } from "@/lib/store/others/useValidateOnlineStore";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueue } from "@/lib/server/queue/queue-provider";
import { Skeleton } from "../ui/skeleton";
import { createClient } from "@/utils/supabase/client";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Clock, Dot, IdCardIcon } from "lucide-react";
import { FixedSizeList as List } from "react-window";
import type { ListChildComponentProps } from "react-window";
import { Input } from "../ui/input";
import { useState, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { toast } from "sonner";

// Queue Item Component for react-window
const QueueItemComponent = ({
  index,
  style,
  data,
}: ListChildComponentProps<QueueItem[]>) => {
  const item = data[index];
  const { selectedItem, setSelectedItem } = useValidateOnlineStore();

  const handleCardClick = () => {
    if (item.status === "done") {
      toast.info("This patient queue was already served.");
      return;
    }
    setSelectedItem(item);
  };

  const isSelected = selectedItem?.id === item.id;

  return (
    <div style={style} className="px-1 py-1">
      <div
        onClick={handleCardClick}
        className={`flex items-center justify-between p-3 bg-white rounded-lg border 
          ${
            isSelected
              ? "border-primary ring-2 ring-primary/30 bg-primary/10"
              : item.status === "serving"
              ? "border-primary ring-1 ring-primary/30"
              : "border-gray-200"
          }
          hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer`}
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-700">
            {index + 1}
          </div>
          <div>
            <p className="font-medium text-gray-900">{item.queue_code}</p>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <IdCardIcon className="w-4 h-4" />
              <span>{item.id}</span>
              <Clock className="w-4 h-4 ml-2" />
              <span>{item.status}</span>
            </div>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`${
            item.status === "waiting"
              ? "text-primary border-primary/20 bg-primary/10"
              : item.status === "serving"
              ? "text-green-600 border-green-200 bg-green-50"
              : item.status === "skipped"
              ? "text-orange-600 border-orange-200 bg-orange-50"
              : "text-gray-600 border-gray-200 bg-gray-50"
          } font-medium`}
        >
          {item.status}
        </Badge>
      </div>
    </div>
  );
};

export default function ValidateOnlineDisplay() {
  const supabase = createClient();
  const [filterText, setFilterText] = useState("");

  // Stores
  const queueItems = useInitialQueueStore((s) => s.queue);
  const setInitialQueues = useInitialQueueStore((s) => s.setQueue);
  const {
    addQueueItem: addQueueItemIT,
    updateQueueItem: updateQueueItemIT,
    removeQueueItem: removeQueueItemIT,
  } = useInitialQueueStore();

  // Categorize queue items by status
  const categorized = useMemo(() => {
    const waiting = queueItems.filter((item) => item.status === "waiting");
    const skipped = queueItems.filter((item) => item.status === "skipped");
    const done = queueItems.filter((item) => item.status === "done");
    return { waiting, skipped, done };
  }, [queueItems]);

  // Filter items based on search text
  const filteredItems = (status: keyof typeof categorized) =>
    categorized[status].filter(
      (item) =>
        item.queue_code.toLowerCase().includes(filterText.toLowerCase()) ||
        item.id.toString().includes(filterText)
    );

  // Helper functions for status display

  const getStatusText = (status: string) => {
    switch (status) {
      case "waiting":
        return "Waiting";
      case "serving":
        return "Serving";
      case "skipped":
        return "Skipped";
      case "done":
        return "Done";
      default:
        return status;
    }
  };

  // Fetch queue on load
  const { data, isLoading, isFetching } = useQuery<QueueItem[]>({
    queryKey: ["validate-online-queue"],
    queryFn: () => getQueue("online"),
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!isLoading && !isFetching) setInitialQueues(data ?? []);
  }, [data, isLoading, isFetching, setInitialQueues]);

  // Supabase Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("queue-online")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue",
          filter: "step=eq.online",
        },
        (payload) => {
          const eventType = payload.eventType;
          const newData = payload.new as QueueItem;
          const oldData = payload.old as QueueItem;

          switch (eventType) {
            case "INSERT":
              addQueueItemIT(newData);
              break;
            case "UPDATE":
              updateQueueItemIT(newData);
              break;
            case "DELETE":
              removeQueueItemIT(oldData.id);
              break;
            default:
              console.warn("Unhandled event:", payload);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [addQueueItemIT, updateQueueItemIT, removeQueueItemIT, supabase]);

  if (isLoading || isFetching)
    return <Skeleton className="w-full mx-auto h-full" />;

  return (
    <div className="w-full mx-auto bg-white space-y-3 p-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Validate Online Queue
        </h2>
        <p className="text-gray-600">
          Current patients waiting for online validation
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <Tabs defaultValue="waiting" className="w-full">
            <div className="mb-1 space-y-1">
              <Input
                type="text"
                placeholder="Search queue code..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value.toUpperCase())}
              />
            </div>

            <TabsList>
              {(["waiting", "skipped", "done"] as const).map((status) => (
                <TabsTrigger key={status} value={status}>
                  {getStatusText(status)} ({categorized[status].length})
                </TabsTrigger>
              ))}
            </TabsList>

            <small className="text-muted-foreground flex gap-1 mt-2">
              <Dot />
              Select a patient from the queue below to begin validation.
            </small>

            {(["waiting", "skipped", "done"] as const).map((status) => (
              <TabsContent value={status} key={status}>
                {filteredItems(status).length > 0 ? (
                  <List
                    height={400}
                    itemCount={filteredItems(status).length}
                    itemSize={80}
                    width="100%"
                    itemData={filteredItems(status)}
                  >
                    {QueueItemComponent}
                  </List>
                ) : (
                  <div className="p-6 text-center text-gray-500">
                    No {getStatusText(status)} items.
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
