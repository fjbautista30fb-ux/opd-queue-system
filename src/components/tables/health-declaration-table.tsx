"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { HealthDeclarationT } from "@/schema/health-declaration-schema";

type TableT = {
  data: HealthDeclarationT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: HealthDeclarationT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export default function HealthDeclarationTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
}: TableT) {
  const columns: ColumnDef<HealthDeclarationT>[] = [
    {
      header: "ID",
      accessorKey: "hd_id",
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
              const hd = row.original;
              onEdit?.({
                hd_id: hd.hd_id,
                symptom: hd.symptom,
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
              const hd = row.original;
              onConfirm?.({
                confirmOpen: true,
                confirmType: "destructive",
                title: "Delete Patient Status?",
                description: `Are you sure you want to delete ( ${hd.symptom} )?`,
                confirmButton: "Delete",
                confirmFunc: () => onDelete?.(hd.hd_id),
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
