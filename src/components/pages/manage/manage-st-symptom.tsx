"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { StSymptomForm } from "@/components/modals/st-symptom-form";
import SymptomTable from "@/components/tables/symptom-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createStSymptom,
  deleteStSymptom,
  getAllStSymptomByStId,
  updateStSymptom,
} from "@/lib/server/st-symptoms";
import { StSymptomFormData, StSymptomT } from "@/schema/st-symptom-schema";
import { ArrowLeft, CheckLineIcon, Plus } from "lucide-react";
import Link from "next/link";

export default function STSymptomPage({ st_id }: { st_id: number }) {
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
  } = useEntity<StSymptomT, StSymptomFormData>({
    entityName: "Symptom",
    queryKey: ["st-symptom", st_id],
    getAllFn: () => getAllStSymptomByStId(st_id),
    createFn: (data) =>
      createStSymptom({
        st_id: data.st_id,
        symptom: data.symptom.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateStSymptom(id as number, {
        st_id: data.st_id,
        symptom: data.symptom.toUpperCase(),
      }),
    deleteFn: (id) => deleteStSymptom(id as number),
    formatData: (data) => ({
      st_id: data.st_id,
      symptom: data.symptom.toUpperCase(),
    }),
    getId: (data) => data.id,
  });

  return (
    <main className="w-full py-4 px-8">
      <Link href="/manage/screening-tool" passHref>
        <Button variant="outline" size="sm" className="m-2">
          <ArrowLeft /> Back
        </Button>
      </Link>
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <CheckLineIcon />
          Symptom Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Symptom
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <SymptomTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
          canDelete={canDelete}
        />
        <StSymptomForm
          open={open}
          setOpen={setOpen}
          defaultValues={selectedEntity ?? null}
          onSubmit={handleSubmit}
          onConfirm={handleConfirm}
          st_id_d={st_id}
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
