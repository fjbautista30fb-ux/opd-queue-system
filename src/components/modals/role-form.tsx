"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { roleSchema, RoleFormData } from "@/schema/role-schema";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { availablePermissions } from "@/lib/constants/permissions";

type Props = {
  open: boolean;
  setOpen: (d: boolean) => void;
  defaultValues?: RoleFormData | null;
  onSubmit: (data: RoleFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function RoleForm({
  open,
  setOpen,
  defaultValues,
  onSubmit,
  onConfirm,
}: Props) {
  const isEdit = defaultValues != null;

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      role: "",
      permissions: [],
    },
  });

  useEffect(() => {
    if (isEdit && defaultValues) {
      form.reset(defaultValues);
    } else {
      form.reset({ role: "", permissions: [] });
    }
  }, [defaultValues, isEdit, form]);

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: `${isEdit ? "Update" : "Add"} Role?`,
      description: `Are you sure you want to ${
        isEdit ? "update" : "add"
      } this role?`,
      confirmButton: isEdit ? "Update" : "Save",
      confirmFunc: () => onSubmit(data),
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Role" : "Add Role"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the role details below"
              : "Enter details to create a new role"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={confirmMe} className="space-y-4">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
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
              name="permissions"
              render={({ field }) => {
                const selectedPermissions = field.value || [];
                return (
                  <FormItem>
                    <FormLabel>Permissions</FormLabel>
                    <div className="space-y-2">
                      {availablePermissions.map((permission, idx) => {
                        const isChecked =
                          selectedPermissions.includes(permission);

                        return (
                          <FormControl key={permission}>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`permission-${idx}`}
                                checked={isChecked}
                                onCheckedChange={(checked: boolean) => {
                                  const updated = checked
                                    ? [...selectedPermissions, permission]
                                    : selectedPermissions.filter(
                                        (p) => p !== permission
                                      );
                                  field.onChange(updated);
                                }}
                              />
                              <FormLabel htmlFor={`permission-${idx}`}>
                                {permission}
                              </FormLabel>
                            </div>
                          </FormControl>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                );
              }}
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
