"use client";

import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { getAllTriage } from "@/lib/server/triage";
import { FormCombobox } from "../form/combobox";
import { ServiceFormData, serviceSchema } from "@/schema/service-schema";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { TriageT } from "@/schema/triage-schema";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: ServiceFormData | null;
  onSubmit: (data: ServiceFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  clinicId: number;
};

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ServiceForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
  clinicId,
}: Props) {
  const isEdit = !!defaultValues;

  const { data: triage = [] } = useQuery<TriageT[]>({
    queryKey: ["triage"],
    queryFn: getAllTriage,
  });

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      service: "",
      triage_id: 0,
      clinic_id: clinicId,
      schedule_availability: [],
      service_code: "",
      ...defaultValues,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    reset,
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "schedule_availability",
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      reset(defaultValues);
    } else {
      reset({
        service: "",
        triage_id: 0,
        clinic_id: clinicId,
        schedule_availability: [],
        service_code: "",
      });
    }
  }, [defaultValues, isEdit, reset, clinicId]);

  const confirmMe = handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Service?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this service?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Service" : "Add Service"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the service details below"
              : "Enter details to create a new service"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            {/* Service Name */}
            <FormField
              control={control}
              name="service"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="..." className="uppercase" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Service Code */}
            <FormField
              control={control}
              name="service_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Code</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="..." className="uppercase" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Triage Select */}
            <FormField
              control={control}
              name="triage_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Triage</FormLabel>
                  <FormControl>
                    <FormCombobox
                      options={triage.map((t) => ({
                        label: t.triage_name,
                        value: t.triage_id,
                      }))}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select triage"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Schedule Fields */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <FormLabel>Schedules</FormLabel>
                <Button
                  type="button"
                  onClick={() =>
                    append({
                      days: [],
                      start_time: "",
                      end_time: "",
                    })
                  }
                  variant="outline"
                  size="sm"
                >
                  Add Schedule
                </Button>
              </div>

              {fields.map((field, index) => (
                <div key={field.id} className="border p-4 rounded space-y-4">
                  {/* Days toggle */}
                  <div>
                    <FormLabel className="text-sm">Days</FormLabel>
                    <FormField
                      control={control}
                      name={`schedule_availability.${index}.days`}
                      render={({ field }) => {
                        const value = field.value ?? [];

                        return (
                          <FormItem className="flex flex-wrap gap-2">
                            {daysOfWeek.map((day) => {
                              const isSelected = value.includes(day);

                              return (
                                <FormControl key={day}>
                                  <label
                                    className={cn(
                                      "flex items-center space-x-2 rounded-full border px-3 py-1 text-xs cursor-pointer select-none transition-colors",
                                      isSelected
                                        ? "bg-violet-600 text-white border-violet-600"
                                        : "bg-muted text-muted-foreground border-muted"
                                    )}
                                  >
                                    <Checkbox
                                      checked={isSelected}
                                      onCheckedChange={(checked) => {
                                        const updated = checked
                                          ? [...value, day]
                                          : value.filter((d) => d !== day);
                                        field.onChange(updated);
                                      }}
                                      className="h-4 w-4"
                                    />
                                    <span>{day}</span>
                                  </label>
                                </FormControl>
                              );
                            })}
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                  </div>

                  {/* Time pickers */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                    {/* Start Time */}
                    <FormField
                      control={control}
                      name={`schedule_availability.${index}.start_time`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* End Time */}
                    <FormField
                      control={control}
                      name={`schedule_availability.${index}.end_time`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>End Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Remove schedule */}
                  <div className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isEdit
                    ? "Updating..."
                    : "Saving..."
                  : isEdit
                  ? "Update"
                  : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
