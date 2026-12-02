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
import {
  WarningSignFormData,
  warningSignSchema,
} from "@/schema/warning-sign-schema";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: WarningSignFormData | null;
  onSubmit: (data: WarningSignFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function WarningSignForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
}: Props) {
  const isEdit = defaultValues != null;

  const form = useForm<WarningSignFormData>({
    resolver: zodResolver(warningSignSchema),
    defaultValues: {
      warning_sign: "",
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset({ warning_sign: defaultValues.warning_sign });
    } else {
      form.reset({ warning_sign: "" });
    }
  }, [defaultValues, isEdit, form]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Warning Sign?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this sign?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Warning Sign" : "Add Warning Sign"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the warning sign details below"
              : "Enter details to create a new warning sign"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            <FormField
              control={form.control}
              name="warning_sign"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Warning Sign</FormLabel>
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
