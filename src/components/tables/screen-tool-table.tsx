"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ListTree, Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import Link from "next/link";
import { ScreenToolT } from "@/schema/screen-tool-schema";

type TableT = {
  data: ScreenToolT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: ScreenToolT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  canDelete: boolean;
};

export default function ScreenToolTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
  canDelete,
}: TableT) {
  const columns: ColumnDef<ScreenToolT>[] = [
    {
      header: "ID",
      accessorKey: "id",
    },
    {
      header: "Screen Tool",
      accessorKey: "screen_tool",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link href={`/manage/screening-tool/${row.original.id}`} passHref>
            <Button asChild variant="secondary">
              <span className="flex items-center">
                <ListTree className="mr-1" />
                Symptoms
              </span>
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              const st = row.original;
              onEdit?.({
                id: st.id,
                screen_tool: st.screen_tool,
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
                const st = row.original;
                onConfirm?.({
                  confirmOpen: true,
                  confirmType: "destructive",
                  title: "Delete Tool?",
                  description: `Are you sure you want to delete ( ${st.screen_tool} )?`,
                  confirmButton: "Delete",
                  confirmFunc: () => onDelete?.(st.id),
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
