"use client";

import { ChartAreaInteractive } from "@/components/dashboard/apointment-chart";
import QueueCountDashboard from "./queue-count";

export default function DashboardPage() {

  return (
    <main className="flex flex-col gap-2 md:gap-4 md:py-4">
     
      <div>
        <QueueCountDashboard />
      </div>
      <div>
        <ChartAreaInteractive />
      </div>
      <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
    </main>
  );
}
