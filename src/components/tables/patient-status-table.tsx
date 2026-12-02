"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { PatientStatusT } from "@/schema/patient-status-schema";

type TableT = {
  data: PatientStatusT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: PatientStatusT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export default function PatientStatusTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
}: TableT) {
  const columns: ColumnDef<PatientStatusT>[] = [
    {
      header: "ID",
      accessorKey: "ps_id",
    },
    {
      header: "Patient Status",
      accessorKey: "patient_status",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const ps = row.original;
              onEdit?.({
                ps_id: ps.ps_id,
                patient_status: ps.patient_status,
              });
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
              const ps = row.original;
              onConfirm?.({
                confirmOpen: true,
                confirmType: "destructive",
                title: "Delete Patient Status?",
                description: `Are you sure you want to delete ( ${ps.patient_status} )?`,
                confirmButton: "Delete",
                confirmFunc: () => onDelete?.(ps.ps_id),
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
