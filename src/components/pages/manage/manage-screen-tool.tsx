"use client";

import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { ScreenToolForm } from "@/components/modals/screen-tool-form";
import ScreenToolTable from "@/components/tables/screen-tool-table";
import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import {
  createScreenTool,
  deleteScreenTool,
  getAllScreenTool,
  updateScreenTool,
} from "@/lib/server/screen-tool";
import { ScreenToolFormData, ScreenToolT } from "@/schema/screen-tool-schema";
import { CheckLineIcon, Plus } from "lucide-react";

export default function ScreenToolPage() {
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
  } = useEntity<ScreenToolT, ScreenToolFormData>({
    entityName: "Screen tool",
    queryKey: ["screen-tool"],
    getAllFn: getAllScreenTool,
    createFn: (data) =>
      createScreenTool({
        screen_tool: data.screen_tool.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateScreenTool(id as number, {
        screen_tool: data.screen_tool.toUpperCase(),
      }),
    deleteFn: (id) => deleteScreenTool(id as number),
    formatData: (data) => ({
      screen_tool: data.screen_tool.toUpperCase(),
    }),
    getId: (data) => data.id,
  });

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <CheckLineIcon />
          Screening Tool Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Tool
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <ScreenToolTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
          canDelete={canDelete}
        />
        <ScreenToolForm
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
