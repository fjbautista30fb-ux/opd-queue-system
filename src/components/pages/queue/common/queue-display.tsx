import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FixedSizeList as List, ListChildComponentProps } from "react-window";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

import { Clock, Dot, IdCardIcon } from "lucide-react";

import {
  ConfirmDialog,
  ConfirmDialogT,
} from "@/components/alerts/alert-confirmation";

import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import { ActiveUser } from "@/hooks/use-active-user";
import { QueueStepsT } from "@/lib/constants/queue-steps";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import {
  updateQueueStatusById,
  updateToDoneExcept,
} from "@/lib/server/queue/queueStatus";
import { PrefixType, useQueueFilterStore } from "@/lib/store/others/useQueueFilter";
import { ServingT } from "@/lib/store/serving/useVitalSignServing";
import { PrefixFilterDropdown } from "@/components/ui/prefix-filter-dropdown";
import { useServingClinicStore } from "@/lib/store/others/servingClinic";

interface QueueComponentProps {
  step: string;
  stepDB: QueueStepsT;
  triage: number;
  user: ActiveUser;
  currentLocation?: string;
  queueItems?: QueueItem[];
  baseRoute: string;
  useServingStore: () => {
    serving: QueueItem | null;
    setServing: (data: QueueItem & { start_time: string }) => void;
    resetData: () => void;
  };
  currentServing?: ServingT | null;
}

export default function QueueDisplay({
  step,
  stepDB,
  user,
  triage,
  queueItems = [],
  baseRoute,
  useServingStore,
}: QueueComponentProps) {
  const [confirmation, setConfirmation] = useState(false);
  const [dialogDetails, setDialogDetails] = useState<ConfirmDialogT | null>(
    null
  );
  const [filterText, setFilterText] = useState("");
  const { selectedPrefixes } = useQueueFilterStore();
  const { servingClinic } = useServingClinicStore();

  const { setServing } = useServingStore();
  const router = useRouter();
  const time = getFormattedDatePH().split(" ")[1];

  // Helper function to filter queue items based on priority type
  const filterQueueByType = useCallback(
    (items: QueueItem[]) => {
      // If no prefixes selected, show all items
      if (selectedPrefixes.length === 0) return items;

      return items.filter((item) => {
        const prefix = item.queue_code.split("-")[1]; // Extract prefix from queue code
        return selectedPrefixes.includes(prefix as PrefixType);
      });
    },
    [selectedPrefixes]
  );

  const categorized = useMemo(() => {
    // Apply clinic/service filtering for doctors
    const clinicFiltered = queueItems.filter((q) => {
      if (servingClinic && (stepDB === "clinic" || stepDB === "vital-sign")) {
        const hasClinicCode = servingClinic?.clinic_code !== undefined;
        const hasServiceCode = servingClinic?.service_code !== undefined;
        
        // For doctors, filter by both clinic and service codes combined
        if (hasClinicCode && hasServiceCode && servingClinic.clinic_code && servingClinic.service_code) {
          const combinedCode = servingClinic.clinic_code + servingClinic.service_code;
          return q.queue_code.includes(combinedCode);
        }
        // Fallback to clinic code only if no service code
        else if (hasClinicCode && servingClinic.clinic_code) {
          return q.queue_code.includes(servingClinic.clinic_code);
        }
      }
      return true; // Show all if no clinic filtering
    });

    const baseFiltered = {
      waiting: clinicFiltered.filter((q) => 
        q.status === "waiting" && q.step === stepDB && q.triage === triage
      ),
      skipped: clinicFiltered.filter((q) => 
        q.status === "skipped" && q.step === stepDB && q.triage === triage
      ),
      done: clinicFiltered.filter((q) => 
        q.status === "done" &&
        q.step === stepDB &&
        q.triage === triage &&
        q.served_by === user?.id
      ),
    };

    // Apply queue type filter for all steps
    return {
      waiting: filterQueueByType(baseFiltered.waiting),
      skipped: filterQueueByType(baseFiltered.skipped),
      done: filterQueueByType(baseFiltered.done),
    };
  }, [queueItems, stepDB, triage, user, filterQueueByType, servingClinic]);

  const filteredItems = (status: keyof typeof categorized) =>
    categorized[status].filter((item) =>
      item.queue_code.toUpperCase().includes(filterText)
    );

  const servingItem = queueItems.find(
    (q) =>
      q.status === "serving" && q.triage === triage && q.served_by === user?.id
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "serving":
        return "bg-primary text-white border-primary";
      case "waiting":
        return "bg-secondary";
      case "skipped":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "done":
        return "bg-green-200 text-green-800 border-green-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "serving":
        return "Serving";
      case "waiting":
        return "Waiting";
      case "skipped":
        return "Skipped";
      case "done":
        return "Done";
      default:
        return "Unknown";
    }
  };

  const setEmergency = (item: QueueItem) => {
    if (
      user.role.permissions.length === 1 &&
      user.role.permissions.includes("entrance queue")
    ) {
      toast.error("You do not have permission to serve patients");
      return;
    }

    if (item.status === "done") {
      toast.info("This patient queue was already served.");
      return;
    }

    if (servingItem) {
      toast.error(`Finish current patient first.`);
      return;
    }

    setDialogDetails({
      confirmOpen: true,
      confirmType: "default",
      title: item.status === "skipped" ? "Serve OWC Patient?" : "Emergency?",
      description: `Are you sure you want to serve patient code (${item.queue_code})?`,
      confirmButton: "Serve",
      confirmFunc: () => confirmEmergency(item),
    });

    setConfirmation(true);
  };

  const confirmEmergency = async (item: QueueItem) => {
    try {
      const [allDone, oneServing] = await Promise.all([
        updateToDoneExcept(Number(item.id), stepDB),
        updateQueueStatusById(Number(item.id), "serving"),
      ]);

      if (allDone?.success && oneServing?.success) {
        router.replace(`${baseRoute}/2`);
        setServing({ ...item, start_time: time });
      } else {
        toast.error("Failed to update queue status.");
      }
    } catch (error) {
      toast.error("Something went wrong while updating the queue.");
      console.error(error);
    } finally {
      setConfirmation(false);
    }
  };

  return (
    <div className="w-full mx-auto bg-white space-y-3">
      {/* Now Serving */}

      <Card className="bg-gray-100 border-gray-200">
        <CardContent className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xl font-bold text-gray-900">Now Serving</h4>
              <p className="text-sm text-gray-600">{step}</p>
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold text-gray-900 ">
                {servingItem?.queue_code ?? "---"}
              </h1>
            </div>
          </div>
        </CardContent>
      </Card>


      <Card className={`bg-gray-50 border-gray-200 `}>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between py-2">
            <p className="text-lg font-semibold text-gray-900">Queue List</p>

            {/* Prefix Filter Dropdown for all steps */}
            <PrefixFilterDropdown />
          </div>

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
              For emergency calls, select the patient queue below.
            </small>

            {(["waiting", "skipped", "done"] as const).map((status) => (
              <TabsContent value={status} key={status}>
                {filteredItems(status).length > 0 ? (
                  <List
                    height={400}
                    itemCount={filteredItems(status).length}
                    itemSize={80}
                    width="100%"
                  >
                    {({ index, style }: ListChildComponentProps) => {
                      const item = filteredItems(status)[index];
                      return (
                        <div style={style} key={item.id} className="px-1 py-1">
                          <div
                            role="button"
                            aria-label={`Serve patient ${item.queue_code}`}
                            onClick={() => setEmergency(item)}
                            className={`flex items-center justify-between p-3 bg-white rounded-lg border 
                              ${
                                item.status === "serving"
                                  ? "border-blue-500 ring-1 ring-blue-300"
                                  : "border-gray-200"
                              }
                              hover:border-red-200 hover:bg-red-50/50 transition-colors cursor-pointer`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-700">
                                {index + 1}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {item.queue_code}
                                </p>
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
                              className={`${getStatusColor(
                                item.status
                              )} font-medium`}
                            >
                              {getStatusText(item.status)}
                            </Badge>
                          </div>
                        </div>
                      );
                    }}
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

      <ConfirmDialog
        confirmOpen={confirmation}
        confirmType={dialogDetails?.confirmType}
        setConfirmOpen={setConfirmation}
        title={dialogDetails?.title}
        description={dialogDetails?.description}
        confirmButton={dialogDetails?.confirmButton}
        confirmFunc={dialogDetails?.confirmFunc}
      />
    </div>
  );
}
