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
  ScreenToolFormData,
  screenToolSchema,
} from "@/schema/screen-tool-schema";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: ScreenToolFormData | null;
  onSubmit: (data: ScreenToolFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function ScreenToolForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
}: Props) {
  const isEdit = !!defaultValues;

  const form = useForm<ScreenToolFormData>({
    resolver: zodResolver(screenToolSchema),
    defaultValues: {
      screen_tool: "",
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset({ screen_tool: defaultValues.screen_tool });
    } else {
      form.reset({ screen_tool: "" });
    }
  }, [defaultValues, isEdit, form]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Screen Tool?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this tool?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Tool" : "Add Tool"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update screening tool details below"
              : "Enter details to create a new screening tool"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            <FormField
              control={form.control}
              name="screen_tool"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Screening Tool</FormLabel>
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
