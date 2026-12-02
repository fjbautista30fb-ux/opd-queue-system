"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";

type DataT = {
  triage_id: number;
  triage_name: string;
};

type TableT = {
  data: DataT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: DataT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export default function TriageTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
}: TableT) {
  const columns: ColumnDef<DataT>[] = [
    {
      header: "ID",
      accessorKey: "triage_id",
    },
    {
      header: "Triage",
      accessorKey: "triage_name",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const triage = row.original;
              onEdit?.(triage);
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
              const triage = row.original;
              onConfirm?.({
                confirmOpen: true,
                confirmType: "destructive",
                title: "Delete Triage?",
                description: `Are you sure you want to delete ( ${triage.triage_name} )?`,
                confirmButton: "Delete",
                confirmFunc: () => onDelete?.(triage.triage_id),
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
