"use client";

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
import { ConfirmDialogT } from "../alerts/alert-confirmation";
import { FormCombobox } from "./combobox";
import { Badge } from "../ui/badge";
import PageLoading from "../loading/page-loading";
import useFinalFormHook from "@/hooks/final-triage-hooks/ft-form-hook";
import { FinalTriageFormData } from "@/schema/final-triage-schema";

export type ITFProps = {
  onSubmit: (data: FinalTriageFormData) => void;
  onConfirm?: (arg: ConfirmDialogT) => void;
};

export function FinalTriageForm({ onConfirm, onSubmit }: ITFProps) {
  const {
    getSigns,
    filteredServices,
    setSelectedClinic,
    isLoading,
    filteredClinics,
    form,
    confirmMe,
  } = useFinalFormHook(onSubmit, onConfirm);

  if (isLoading) return <PageLoading text="Form Loading..." />;
  // confirmMe
  return (
    <Form {...form}>
      <form onSubmit={confirmMe} className="space-y-5">
        <FormField
          control={form.control}
          name="recommended_clinic"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recommended Clinic</FormLabel>
              <FormControl>
                <FormCombobox
                  options={
                    filteredClinics?.map((c) => ({
                      label: c.clinic,
                      value: c.clinic_id,
                    })) ?? []
                  }
                  value={field.value}
                  onChange={(value: number | string) => {
                    const numericValue =
                      typeof value === "string" ? parseInt(value, 10) : value;
                    setSelectedClinic(numericValue);
                    field.onChange(value);
                  }}
                  placeholder="Select..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="recommended_service"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recommended Service</FormLabel>
              <FormControl>
                <FormCombobox
                  options={
                    filteredServices?.map((t) => ({
                      label: t.service,
                      value: t.clinic_service_id,
                    })) ?? []
                  }
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* symptoms */}
        <FormField
          control={form.control}
          name="signs"
          render={({ field }) => {
            const selectedSymptomIds = field.value || [];

            return (
              <FormItem>
                <FormLabel>Select Symptoms</FormLabel>
                <div className="flex gap-2 flex-wrap">
                  {getSigns?.data?.map((s) => {
                    const isSelected = selectedSymptomIds.includes(s.ws_id);

                    const toggleSelection = () => {
                      const updated = isSelected
                        ? selectedSymptomIds.filter((id) => id !== s.ws_id)
                        : [...selectedSymptomIds, s.ws_id];
                      field.onChange(updated);
                    };

                    return (
                      <Badge
                        variant={isSelected ? "default" : "outline"}
                        key={s.ws_id}
                        onClick={toggleSelection}
                        className="p-2 cursor-pointer"
                      >
                        {s.warning_sign}
                      </Badge>
                    );
                  })}
                </div>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="other_sign"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{`Other sign`}</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter location..."
                  {...field}
                  className="p-5"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="disposition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Final disposition</FormLabel>
              <FormControl>
                <FormCombobox
                  options={[
                    { label: "Outpatient Department", value: "OPD" },
                    { label: "Emergency Room 1", value: "ER1" },
                    { label: "Emergency Room 2", value: "ER2" },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-3 w-full pt-7">
          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting}
            className="p-6 cursor-pointer"
          >
            {form.formState.isSubmitting
              ? "⏳ Saving..."
              : "Save Patient Details"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
