"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ConfirmDialogT } from "../alerts/alert-confirmation";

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
import {
  HealthDeclarationFormData,
  healthDeclarationSchema,
} from "@/schema/health-declaration-schema";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: HealthDeclarationFormData | null;
  onSubmit: (data: HealthDeclarationFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function HealthDeclarationForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
}: Props) {
  const isEdit = !!defaultValues;

  const form = useForm<HealthDeclarationFormData>({
    resolver: zodResolver(healthDeclarationSchema),
    defaultValues: {
      symptom: "",
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset(defaultValues);
    } else {
      form.reset({ symptom: "" });
    }
  }, [defaultValues, isEdit, form]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Symptom?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this symptom?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit" : "Add"} Symptom</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the symptom details below"
              : "Enter details to create a new symptom"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            <FormField
              control={form.control}
              name="symptom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Symptom</FormLabel>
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
