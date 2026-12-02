"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { ClinicFormData, clinicSchema } from "@/schema/clinic-schema";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: ClinicFormData | null;
  onSubmit: (data: ClinicFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function ClinicForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
}: Props) {
  const isEdit = defaultValues != null;

  const form = useForm<ClinicFormData>({
    resolver: zodResolver(clinicSchema),
    defaultValues: {
      clinic: "",
      clinic_code: "",
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset({
        clinic: defaultValues.clinic,
        clinic_code: defaultValues.clinic_code,
      });
    } else {
      form.reset({ clinic: "", clinic_code: "" });
    }
  }, [defaultValues, isEdit, form]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Clinic?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this clinic?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Clinic" : "Add Clinic"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the clinic details below"
              : "Enter details to create a new clinic"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            <FormField
              control={form.control}
              name="clinic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Clinic</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="..."
                      className="uppercase"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clinic_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Clinic Code</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="..."
                      className="uppercase"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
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
