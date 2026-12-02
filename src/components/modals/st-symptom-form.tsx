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
import { StSymptomFormData, stSymptomSchema } from "@/schema/st-symptom-schema";
import { FormCombobox } from "../form/combobox";
import { useQuery } from "@tanstack/react-query";
import { ScreenToolT } from "@/schema/screen-tool-schema";
import { getAllScreenTool } from "@/lib/server/screen-tool";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: StSymptomFormData | null;
  onSubmit: (data: StSymptomFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
  st_id_d: number;
};

export function StSymptomForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
  st_id_d,
}: Props) {
  const { data: screenTool = [] } = useQuery<ScreenToolT[]>({
    queryKey: ["triage"],
    queryFn: getAllScreenTool,
  });
  const isEdit = !!defaultValues;

  const form = useForm<StSymptomFormData>({
    resolver: zodResolver(stSymptomSchema),
    defaultValues: {
      st_id: st_id_d,
      symptom: "",
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset({ symptom: defaultValues.symptom, st_id: st_id_d });
    } else {
      form.reset({ symptom: "", st_id: st_id_d });
    }
  }, [defaultValues, isEdit, form, st_id_d]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Symptom?`,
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
            <FormField
              control={form.control}
              name="st_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Screening tool</FormLabel>
                  <FormControl>
                    <FormCombobox
                      options={screenTool.map((t) => ({
                        label: t.screen_tool,
                        value: t.id,
                      }))}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select screen tool"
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
