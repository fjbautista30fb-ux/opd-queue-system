"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { ClinicForm } from "@/components/modals/clinic-form";
import ClinicTable from "@/components/tables/clinic-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createClinic,
  deleteClinic,
  getAllClinic,
  updateClinic,
} from "@/lib/server/clinic";
import { ClinicFormData, ClinicT } from "@/schema/clinic-schema";
import { BuildingIcon, Plus } from "lucide-react";

export default function ClinicPage() {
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
  } = useEntity<ClinicT, ClinicFormData>({
    entityName: "Clinic",
    queryKey: ["clinics"],
    getAllFn: getAllClinic,
    createFn: (data) =>
      createClinic({
        clinic: data.clinic.toUpperCase(),
        clinic_code: data.clinic_code.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateClinic(id as number, {
        clinic: data.clinic.toUpperCase(),
        clinic_code: data.clinic_code.toUpperCase(),
      }),
    deleteFn: (id) => deleteClinic(id as number),
    formatData: (data) => ({
      clinic: data.clinic.toUpperCase(),
      clinic_code: data.clinic_code.toUpperCase(),
    }),
    getId: (data) => data.clinic_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <BuildingIcon />
          Clinic Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Clinic
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <ClinicTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
          canDelete={canDelete}
        />
        <ClinicForm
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
