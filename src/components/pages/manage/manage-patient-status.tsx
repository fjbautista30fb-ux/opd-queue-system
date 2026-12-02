"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createPatientStatus,
  deletePatientStatus,
  getAllPatientStatus,
  updatePatientStatus,
} from "@/lib/server/patient-status";
import {
  PatientStatusFormData,
  PatientStatusT,
} from "@/schema/patient-status-schema";
import { ListTodoIcon, Plus } from "lucide-react";
import PatientStatusTable from "../../tables/patient-status-table";
import { PatientStatusForm } from "../../modals/patient-status-form";

export default function PatientStatusPage() {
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
  } = useEntity<PatientStatusT, PatientStatusFormData>({
    entityName: "Patient status",
    queryKey: ["patient-status"],
    getAllFn: getAllPatientStatus,
    createFn: (data) =>
      createPatientStatus({
        patient_status: data.patient_status.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updatePatientStatus(id as number, {
        patient_status: data.patient_status.toUpperCase(),
      }),
    deleteFn: (id) => deletePatientStatus(id as number),
    formatData: (data) => ({
      patient_status: data.patient_status.toUpperCase(),
    }),
    getId: (data) => data.ps_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <ListTodoIcon />
          Patient Status Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Status
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <PatientStatusTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
        />
        <PatientStatusForm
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
