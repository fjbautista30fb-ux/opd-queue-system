"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { WarningSignT } from "@/schema/warning-sign-schema";

type TableT = {
  data: WarningSignT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: WarningSignT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  canDelete: boolean;
};

export default function WarningSignTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
  canDelete,
}: TableT) {
  const columns: ColumnDef<WarningSignT>[] = [
    {
      header: "ID",
      accessorKey: "ws_id",
    },
    {
      header: "Sign",
      accessorKey: "warning_sign",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const ws = row.original;
              onEdit?.({
                ws_id: ws.ws_id,
                warning_sign: ws.warning_sign,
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
                const ws = row.original;
                onConfirm?.({
                  confirmOpen: true,
                  confirmType: "destructive",
                  title: "Delete Sign?",
                  description: `Are you sure you want to delete ( ${ws.warning_sign} )?`,
                  confirmButton: "Delete",
                  confirmFunc: () => onDelete?.(ws.ws_id),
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
