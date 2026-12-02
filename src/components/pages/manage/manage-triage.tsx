"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { TriageForm } from "@/components/modals/triage-form";
import TriageTable from "@/components/tables/triage-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createTriage,
  deleteTriage,
  getAllTriage,
  updateTriage,
} from "@/lib/server/triage";
import { TriageFormData, TriageT } from "@/schema/triage-schema";
import { Building2Icon, Plus } from "lucide-react";

export default function TriagePage() {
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
  } = useEntity<TriageT, TriageFormData>({
    entityName: "Triage",
    queryKey: ["triage"],
    getAllFn: getAllTriage,
    createFn: (data) =>
      createTriage({
        triage_name: data.triage_name.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateTriage(id as number, {
        triage_name: data.triage_name.toUpperCase(),
      }),
    deleteFn: (id) => deleteTriage(id as number),
    formatData: (data) => ({
      triage_name: data.triage_name.toUpperCase(),
    }),
    getId: (data) => data.triage_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <Building2Icon />
          Triage Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Triage
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <TriageTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
        />
        <TriageForm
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
