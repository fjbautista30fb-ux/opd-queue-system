"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { StSymptomT } from "@/schema/st-symptom-schema";

type TableT = {
  data: StSymptomT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: StSymptomT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  canDelete: boolean;
};

export default function SymptomTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
  canDelete,
}: TableT) {
  const columns: ColumnDef<StSymptomT>[] = [
    {
      header: "ID",
      accessorKey: "id",
    },
    {
      header: "Tool",
      accessorKey: "screen_tool.screen_tool",
    },
    {
      header: "Symptom",
      accessorKey: "symptom",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const sts = row.original;
              onEdit?.({
                id: sts.id,
                symptom: sts.symptom,
                st_id: sts.st_id,
              });
            }}
          >
            <Pencil className="mr-1" />
            Edit
          </Button>
          {canDelete && (
            <Button
              variant="outline"
              size="icon"
              className="text-destructive"
              onClick={() => {
                const sts = row.original;
                onConfirm?.({
                  confirmOpen: true,
                  confirmType: "destructive",
                  title: "Delete Symptom?",
                  description: `Are you sure you want to delete ( ${sts.symptom} )?`,
                  confirmButton: "Delete",
                  confirmFunc: () => onDelete?.(sts.id),
                });
              }}
            >
              <Trash2 />
            </Button>
          )}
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
