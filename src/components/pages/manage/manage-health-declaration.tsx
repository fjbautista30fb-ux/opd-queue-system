"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import { ListChecksIcon, Plus } from "lucide-react";
import {
  HealthDeclarationFormData,
  HealthDeclarationT,
} from "@/schema/health-declaration-schema";
import {
  createHealthDeclaration,
  deleteHealthDeclaration,
  getAllHealthDeclaration,
  updateHealthDeclaration,
} from "@/lib/server/health-declaration";
import HealthDeclarationTable from "../../tables/health-declaration-table";
import { HealthDeclarationForm } from "../../modals/health-declaration-form";

export default function HealthDeclarationPage() {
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
  } = useEntity<HealthDeclarationT, HealthDeclarationFormData>({
    entityName: "Health decalration",
    queryKey: ["health-declaration"],
    getAllFn: getAllHealthDeclaration,
    createFn: (data) =>
      createHealthDeclaration({
        symptom: data.symptom.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateHealthDeclaration(id as number, {
        symptom: data.symptom.toUpperCase(),
      }),
    deleteFn: (id) => deleteHealthDeclaration(id as number),
    formatData: (data) => ({
      symptom: data.symptom.toUpperCase(),
    }),
    getId: (data) => data.hd_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <ListChecksIcon />
          Health Declaration Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add symptom
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <HealthDeclarationTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
        />
        <HealthDeclarationForm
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
