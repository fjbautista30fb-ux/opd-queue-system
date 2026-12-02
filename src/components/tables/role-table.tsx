"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import DynamicTable from "./table-display";
import { RoleT } from "@/schema/role-schema";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { Badge } from "../ui/badge";

type RoleTableT = {
  roles: RoleT[];
  isError: boolean;
  isLoading: boolean;
  errorAction: () => void;
  onEdit?: (role: RoleT) => void;
  onDelete?: (roleId: number) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  canDelete?: boolean; // ✅ Add this
};

export default function RoleTable({
  roles,
  isError,
  isLoading,
  errorAction,
  onEdit,
  onDelete,
  onConfirm,
  canDelete,
}: RoleTableT) {
  const roleColumns: ColumnDef<RoleT>[] = [
    {
      header: "ID",
      accessorKey: "role_id",
    },
    {
      header: "Role",
      accessorKey: "role",
    },
    {
      header: "Permission",
      accessorKey: "permissions",
      cell: ({ row }) => {
        const permissions = row.original.permissions;
        return (
          <div className="flex flex-wrap gap-0.5">
            {permissions.length > 0 &&
              permissions.map((p, idx) => (
                <Badge key={idx} variant="outline">
                  {p}
                </Badge>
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
              const role = row.original;
              onEdit?.(role);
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
                const role = row.original;
                onConfirm?.({
                  confirmOpen: true,
                  confirmType: "destructive",
                  title: "Delete Role?",
                  description: `Are you sure you want to delete ( ${role.role} )?`,
                  confirmButton: "Delete",
                  confirmFunc: () => onDelete?.(role.role_id),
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
      data={roles}
      columns={roleColumns}
      isLoading={isLoading}
      isError={isError}
      errorAction={errorAction}
    />
  );
}
