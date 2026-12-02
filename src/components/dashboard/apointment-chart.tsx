"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { useQuery } from "@tanstack/react-query";
// import apptTypeCensus, {
//   AppointmentData,
// } from "@/lib/server/dashboard-data/appointment-type-census";

const chartConfig = {
  appointment: {
    label: "Appointment Type",
  },
  online: {
    label: "Online",
    color: "var(--chart-1)",
  },
  walkin: {
    label: "Walk In",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function ChartAreaInteractive() {
  const [timeRange, setTimeRange] = React.useState("90d");

  // const {
  //   data: apptChartData1,
  //   isLoading,
  //   isError,
  // } = useQuery<AppointmentData[]>({
  //   queryKey: ["appointment-type-census"],
  //   queryFn: apptTypeCensus,
  // });
  const apptChartData = [
    { date: "2025-07-01", walkin: 267, online: 487 },
    { date: "2025-07-02", walkin: 139, online: 368 },
    { date: "2025-07-03", walkin: 478, online: 173 },
    { date: "2025-07-04", walkin: 222, online: 431 },
    { date: "2025-07-05", walkin: 189, online: 322 },
    { date: "2025-07-06", walkin: 417, online: 140 },
    { date: "2025-07-07", walkin: 358, online: 202 },
    { date: "2025-07-08", walkin: 103, online: 497 },
    { date: "2025-07-09", walkin: 486, online: 119 },
    { date: "2025-07-10", walkin: 321, online: 410 },
    { date: "2025-07-11", walkin: 171, online: 296 },
    { date: "2025-07-12", walkin: 246, online: 370 },
    { date: "2025-07-13", walkin: 429, online: 147 },
    { date: "2025-07-14", walkin: 158, online: 388 },
    { date: "2025-07-15", walkin: 362, online: 210 },
  ];

  const today = new Date();
  const daysToSubtract = timeRange === "30d" ? 30 : timeRange === "7d" ? 7 : 90;
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - daysToSubtract);

  const filteredData = (apptChartData ?? []).filter((item) => {
    const date = new Date(item.date);
    return date >= startDate;
  });

  // if (isLoading) {
  //   return (
  //     <Card className="pt-0">
  //       <CardHeader>
  //         <CardTitle>Area Chart - Interactive</CardTitle>
  //         <CardDescription>Loading chart data...</CardDescription>
  //       </CardHeader>
  //       <CardContent className="text-muted-foreground p-6">
  //         Loading...
  //       </CardContent>
  //     </Card>
  //   );
  // }

  // if (isError) {
  //   return (
  //     <Card className="pt-0">
  //       <CardHeader>
  //         <CardTitle>Area Chart - Interactive</CardTitle>
  //         <CardDescription>Error loading data</CardDescription>
  //       </CardHeader>
  //       <CardContent className="text-destructive p-6">
  //         Something went wrong.
  //       </CardContent>
  //     </Card>
  //   );
  // }

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Patient{"'"}s Appoitment</CardTitle>
          <CardDescription>
            Showing comparison of patients in online and walk in appointment.
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="hidden w-[160px] rounded-lg sm:ml-auto sm:flex"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Last 3 months" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="90d" className="rounded-lg">
              Last 3 months
            </SelectItem>
            <SelectItem value="30d" className="rounded-lg">
              Last 30 days
            </SelectItem>
            <SelectItem value="7d" className="rounded-lg">
              Last 7 days
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillOnline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />{" "}
                {/* Green */}
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="fillWalkin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8} />{" "}
                {/* Violet */}
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="online"
              type="natural"
              fill="url(#fillOnline)"
              stroke="#10B981"
              // stackId="a"
            />
            <Area
              dataKey="walkin"
              type="natural"
              fill="url(#fillWalkin)"
              stroke="#8B5CF6"
              // stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
