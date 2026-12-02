import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from "@/components/ui/card";
import React from "react";
import { getAllTriageOption } from "@/hooks/inital-triage-hooks/form-get-functions";
import { useFinalQueueStore } from "@/lib/store/queue/useFinalQueueListStore";
import { useInitialQueueStore } from "@/lib/store/queue/useInitialQueueListStore";
import { useVitalSignQueueStore } from "@/lib/store/queue/useVitalSignQueueListStore";
import { TriageT } from "@/schema/triage-schema";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

import { Users2 } from "lucide-react";

export default function QueueCountDashboard() {
  const [triageFilter, setTriageFilter] = useState<string>("all");
  const queueItemsI = useInitialQueueStore((s) => s.queue);
  const queueItemsF = useFinalQueueStore((s) => s.queue);
  const queueItemsVS = useVitalSignQueueStore((s) => s.queue);

  const displayCounts = [
    {
      name: "Initial Triage",
      items:
        triageFilter !== "all"
          ? queueItemsI.filter((q) => q.triage === Number(triageFilter))
          : queueItemsI,
    },
    {
      name: "Final Triage",
      items:
        triageFilter !== "all"
          ? queueItemsF.filter((q) => q.triage === Number(triageFilter))
          : queueItemsF,
    },
    {
      name: "Vital Sign",
      items:
        triageFilter !== "all"
          ? queueItemsVS.filter((q) => q.triage === Number(triageFilter))
          : queueItemsVS,
    },
    {
      name: "Clinics",
      items:
        triageFilter !== "all"
          ? queueItemsVS.filter((q) => q.triage === Number(triageFilter))
          : queueItemsVS,
    },
  ];

  const { data: triage = [] } = useQuery<TriageT[]>({
    queryKey: ["triage"],
    queryFn: getAllTriageOption,
  });
  return (
    <Card className="pt-0">
      <div className="flex space-between items-center mt-5">
        <div className="grid flex-1 gap-1">
          <CardTitle>Queue Daily Count</CardTitle>
          <CardDescription>
            Showing comparison of patients in online and walk in appointment.
          </CardDescription>
        </div>
        <Select
          value={triageFilter}
          onValueChange={(value) => setTriageFilter(value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select a fruit" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Triage</SelectLabel>
              <SelectItem className="text-xs" value="all">
                All Triage
              </SelectItem>
              {triage?.map((t, idx) => (
                <SelectItem
                  className="text-xs"
                  value={String(t.triage_id)}
                  key={idx}
                >
                  {t.triage_name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div
        className={`grid grid-cols-1 gap-4 px-4 ${
          displayCounts.length === 4 ? "lg:grid-cols-4" : ""
        } *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs lg:px-6`}
      >
        {displayCounts.map((c, idx) => (
          <Card className="@container/card" key={idx}>
            <CardHeader>
              <CardDescription>{c.name}</CardDescription>
              <CardTitle className="text-3xl font-semibold tabular-nums @[250px]/card:text-3xl flex gap-2 items-center mb-3">
                <Users2 /> {c.items.length}
              </CardTitle>
              <div className="flex gap-1">
                <Badge className="flex gap-2 items-center " variant="secondary">
                  Skipped {c.items.filter((i) => i.status === "skipped").length}
                </Badge>
                <Badge
                  className="flex flex-row gap-2 items-center bg-green-200"
                  variant="secondary"
                >
                  Served: {c.items.filter((i) => i.status === "done").length}
                </Badge>
              </div>
              <CardAction>
                <Badge variant="outline">On Going</Badge>
              </CardAction>
            </CardHeader>
            {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="text-muted-foreground">
                This is for all triage
              </div>
            </CardFooter> */}
          </Card>
        ))}
      </div>
    </Card>
  );
}
