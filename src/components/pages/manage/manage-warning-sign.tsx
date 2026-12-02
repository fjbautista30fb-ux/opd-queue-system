"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { WarningSignForm } from "@/components/modals/warning-sign-form";
import WarningSignTable from "@/components/tables/warning-sign-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createWarningSign,
  deleteWarningSign,
  getAllWarningSign,
  updateWarningSign,
} from "@/lib/server/warning-sign";
import {
  WarningSignFormData,
  WarningSignT,
} from "@/schema/warning-sign-schema";
import { BuildingIcon, Plus } from "lucide-react";

export default function WarningSignPage() {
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
  } = useEntity<WarningSignT, WarningSignFormData>({
    entityName: "Warning Sign",
    queryKey: ["warning-sign"],
    getAllFn: getAllWarningSign,
    createFn: (data) =>
      createWarningSign({
        warning_sign: data.warning_sign.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateWarningSign(id as number, {
        warning_sign: data.warning_sign.toUpperCase(),
      }),
    deleteFn: (id) => deleteWarningSign(id as number),
    formatData: (data) => ({
      warning_sign: data.warning_sign.toUpperCase(),
    }),
    getId: (data) => data.ws_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <BuildingIcon />
          Warning Signs Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Sign
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <WarningSignTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
          canDelete={canDelete}
        />
        <WarningSignForm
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
