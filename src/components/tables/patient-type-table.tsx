"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { PatientTypeT } from "@/schema/patient-type-schema";

type TableT = {
  data: PatientTypeT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: PatientTypeT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export default function PatientTypeTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
}: TableT) {
  const columns: ColumnDef<PatientTypeT>[] = [
    {
      header: "ID",
      accessorKey: "priority_id",
    },
    {
      header: "Patient Type",
      accessorKey: "priority_type",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const pt = row.original;
              onEdit?.({
                priority_id: pt.priority_id,
                priority_type: pt.priority_type,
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
              const pt = row.original;
              onConfirm?.({
                confirmOpen: true,
                confirmType: "destructive",
                title: "Delete Patient Status?",
                description: `Are you sure you want to delete ( ${pt.priority_type} )?`,
                confirmButton: "Delete",
                confirmFunc: () => onDelete?.(pt.priority_id),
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
