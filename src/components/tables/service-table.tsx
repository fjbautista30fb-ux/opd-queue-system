"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { ServiceT } from "@/schema/service-schema";
import { formatTime } from "@/lib/helper/time-format";

type TableT = {
  data: ServiceT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: ServiceT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export default function ServiceTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
}: TableT) {
  const columns: ColumnDef<ServiceT>[] = [
    {
      header: "ID",
      accessorKey: "clinic_service_id",
    },
    {
      header: "Service",
      accessorKey: "service",
    },
    {
      header: "Service Code",
      accessorKey: "service_code",
    },
    {
      header: "Clinic",
      accessorKey: "clinic.clinic",
    },
    {
      header: "Triage",
      accessorKey: "triage.triage_name",
    },
    {
      header: "Available",
      accessorKey: "service_availability.days", // optional; can be used for filtering/sorting
      cell: ({ row }) => {
        const s_a = row.original.service_availability;

        if (!Array.isArray(s_a) || s_a.length === 0) return null;

        return (
          <div className="flex flex-col">
            {s_a.map((s, i) => (
              <div key={i} className="flex gap-2">
                <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {s.days.join(", ")}
                </span>
                <div className="flex">
                  <span className="text-xs text-muted-foreground">
                    {formatTime(s.start_time)} - {formatTime(s.end_time)}
                  </span>{" "}
                </div>
              </div>
            ))}
          </div>
        );
      },
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const service = row.original;
              onEdit?.(service);
            }}
          >
            <Pencil className="mr-1" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="text-destructive"
            onClick={() => {
              const service = row.original;
              onConfirm?.({
                confirmOpen: true,
                confirmType: "destructive",
                title: "Delete Service?",
                description: `Are you sure you want to delete ( ${service.service} )?`,
                confirmButton: "Delete",
                confirmFunc: () => onDelete?.(service.clinic_service_id),
              });
            }}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DynamicTable
      data={data}
      columns={columns}
      isLoading={isLoading}
      isError={isError}
      errorAction={errorAction}
    />
  );
}
