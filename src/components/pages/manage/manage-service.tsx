"use client";
import { ConfirmDialog } from "@/components/alerts/alert-confirmation";

import { Button } from "@/components/ui/button";
import { useEntity } from "@/hooks/useEntity";
import { ArrowLeft, BuildingIcon, Plus } from "lucide-react";
import {
  createService,
  deleteService,
  getServicesByClinic,
  updateService,
} from "@/lib/server/service";
import { ServiceFormData, ServiceT } from "@/schema/service-schema";
import ServiceTable from "@/components/tables/service-table";
import Link from "next/link";
import { ServiceForm } from "@/components/modals/service-form";
import { useParams } from "next/navigation";

export default function ServicePage() {
  const { clinicId: id } = useParams();
  const clinicId = Number(id);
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
  } = useEntity<ServiceT, ServiceFormData>({
    entityName: "Service",
    queryKey: ["services", clinicId],
    getAllFn: () => getServicesByClinic(clinicId),
    createFn: (data) =>
      createService({
        service: data.service.toUpperCase(),
        clinic_id: data.clinic_id,
        triage_id: data.triage_id,
        schedule_availability: data.schedule_availability,
        service_code: data.service_code.toUpperCase(),
      }),
    updateFn: (id, data) =>
      updateService(id as number, {
        service: data.service.toUpperCase(),
        clinic_id: data.clinic_id,
        triage_id: data.triage_id,
        schedule_availability: data.schedule_availability,
        service_code: data.service_code.toUpperCase(),
      }),
    deleteFn: (id) => deleteService(id as number),
    formatData: (data: ServiceT | ServiceFormData) => {
      const schedule_availability =
        "schedule_availability" in data &&
        Array.isArray(data.schedule_availability)
          ? data.schedule_availability
          : "service_availability" in data &&
            Array.isArray(data.service_availability)
          ? data.service_availability.map((s) => ({
              days: s.days,
              start_time: s.start_time,
              end_time: s.end_time,
            }))
          : [];

      return {
        service: data.service.toUpperCase(),
        clinic_id: data.clinic_id,
        triage_id: data.triage_id,
        schedule_availability, // always an array now
        service_code: data.service_code.toUpperCase(),
      };
    },

    getId: (data) => data.clinic_service_id,
  });

  return (
    <main className="w-full py-4 px-8">
      <Link href="/manage/clinic" passHref>
        <Button variant="outline" size="sm" className="m-2">
          <ArrowLeft /> Back
        </Button>
      </Link>
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <BuildingIcon />
          Service Management
        </h2>

        <Button size="lg" onClick={handleAdd}>
          <Plus /> Add Service
        </Button>
      </div>
      <div className="border rounded-xl p-6 w-full">
        <ServiceTable
          data={entities}
          isError={isError}
          isLoading={isLoading}
          errorAction={() => refetch()}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onConfirm={handleConfirm}
        />
        <ServiceForm
          open={open}
          setOpen={setOpen}
          defaultValues={
            selectedEntity
              ? {
                  ...selectedEntity,
                  schedule_availability:
                    selectedEntity.service_availability.map(
                      ({ days, start_time, end_time }) => ({
                        days,
                        start_time,
                        end_time,
                      })
                    ),
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onConfirm={handleConfirm}
          clinicId={clinicId}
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
