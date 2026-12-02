"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { RoleForm } from "@/components/modals/role-form";
import RoleTable from "@/components/tables/role-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createRole,
  deleteRole,
  getAllRoles,
  updateRole,
} from "@/lib/server/role";
import { RoleFormData, RoleT } from "@/schema/role-schema";
import { Plus, Shield } from "lucide-react";

export default function RolePage() {
  // states
  const {
    open,
    setOpen,
    selectedEntity,
    confirmDialog,
    setConfirmDialog,
    dialogDetails,
    entities,
    isLoading,
    isError,
    refetch,
    handleSubmit,
    handleConfirm,
    handleAdd,
    handleEdit,
    handleDelete,
    canDelete,
  } = useEntity<RoleT, RoleFormData>({
    entityName: "Role",
    queryKey: ["roles"],
    getAllFn: getAllRoles,
    createFn: (data) =>
      createRole({
        role: data.role.toUpperCase(),
        permissions: data.permissions,
      }),
    updateFn: (id, data) =>
      updateRole(id as number, {
        role: data.role.toUpperCase(),
        permissions: data.permissions,
      }),
    deleteFn: (id) => deleteRole(id as number),
    formatData: (data) => ({
      role: data.role.toUpperCase(),
      permissions: data.permissions,
    }),
    getId: (role) => role.role_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <Shield />
          Role Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Role
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <RoleTable
          roles={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
          canDelete={canDelete}
        />
        <RoleForm
          open={open}
          setOpen={setOpen}
          defaultValues={selectedEntity ?? null}
          onSubmit={handleSubmit}
          onConfirm={handleConfirm}
        />
        <ConfirmDialog
          confirmOpen={confirmDialog}
          confirmType={dialogDetails?.confirmType}
          setConfirmOpen={setConfirmDialog}
          title={dialogDetails?.title}
          description={dialogDetails?.description}
          confirmButton={dialogDetails?.confirmButton}
          confirmFunc={dialogDetails?.confirmFunc}
        />
      </div>
    </main>
  );
}
