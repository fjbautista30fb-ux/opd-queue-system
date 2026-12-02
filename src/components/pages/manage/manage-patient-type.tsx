"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import { LucideListOrdered, Plus } from "lucide-react";
import {
  PatientTypeFormData,
  PatientTypeT,
} from "@/schema/patient-type-schema";
import {
  createPatientType,
  deletePatientType,
  getAllPatientType,
  updatePatientType,
} from "@/lib/server/patient-type";
import PatientTypeTable from "../../tables/patient-type-table";
import { PatientTypeForm } from "../../modals/patient-type-form";

export default function PatientTypePage() {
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
  } = useEntity<PatientTypeT, PatientTypeFormData>({
    entityName: "Patient status",
    queryKey: ["patient-type"],
    getAllFn: getAllPatientType,
    createFn: (data) =>
      createPatientType({
        priority_type: data.priority_type.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updatePatientType(id as number, {
        priority_type: data.priority_type.toUpperCase(),
      }),
    deleteFn: (id) => deletePatientType(id as number),
    formatData: (data) => ({
      priority_type: data.priority_type.toUpperCase(),
    }),
    getId: (data) => data.priority_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <LucideListOrdered />
          Patient Type Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Patient Type
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <PatientTypeTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
        />
        <PatientTypeForm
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
