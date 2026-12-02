"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ListTree, Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { ClinicT } from "@/schema/clinic-schema";
import Link from "next/link";

type TableT = {
  data: ClinicT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (data: ClinicT) => void;
  onDelete?: (id: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  canDelete: boolean;
};

export default function ClinicTable({
  data,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
  canDelete,
}: TableT) {
  const columns: ColumnDef<ClinicT>[] = [
    {
      header: "ID",
      accessorKey: "clinic_id",
    },
    {
      header: "Clinic",
      accessorKey: "clinic",
    },
    {
      header: "Clinic Code",
      accessorKey: "clinic_code",
    },
    {
      header: "Action",
      id: "action",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link
            href={`/manage/clinic/${row.original.clinic_id}/services`}
            passHref
          >
            <Button asChild variant="secondary">
              <span className="flex items-center">
                <ListTree className="mr-1" />
                Services
              </span>
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              const clinic = row.original;
              onEdit?.({
                clinic_id: clinic.clinic_id,
                clinic: clinic.clinic,
                clinic_code: clinic.clinic_code,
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
                const clinic = row.original;
                onConfirm?.({
                  confirmOpen: true,
                  confirmType: "destructive",
                  title: "Delete Clinic?",
                  description: `Are you sure you want to delete ( ${clinic.clinic} )?`,
                  confirmButton: "Delete",
                  confirmFunc: () => onDelete?.(clinic.clinic_id),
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
