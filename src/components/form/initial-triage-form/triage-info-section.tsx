"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { FormCombobox } from "../combobox";
import { formatTimeTo12Hour } from "@/lib/helper/get-12HFormat";
import { TriageInfoSectionProps, ServiceOption } from "./types";

export function TriageInfoSection({
  form,
  getPatientTypes,
  filteredClinics,
  filteredServices,
  getSymptomsFromST,
  setSelectedClinic,
}: TriageInfoSectionProps) {
  // Get current day of the week
  const currentDay = new Date().toLocaleDateString("en-US", {
    weekday: "short",
  });

  return (
    <div className="space-y-5">
      {/* Patient Type */}
      <FormField
        control={form.control}
        name="patient_type"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Patient Type</FormLabel>
            <FormControl>
              <FormCombobox
                options={
                  getPatientTypes?.data?.map((t) => ({
                    label: t.priority_type,
                    value: t.priority_id,
                  })) ?? []
                }
                value={field.value}
                onChange={field.onChange}
                placeholder="Select..."
                error={!!fieldState.error}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Clinic */}
      <FormField
        control={form.control}
        name="preferred_clinic"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Clinic</FormLabel>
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
                error={!!fieldState.error}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Preferred Service */}
      <FormField
        control={form.control}
        name="preferred_service"
        render={({ field, fieldState }) => {
          // Check service availability for current day
          const serviceOptions: ServiceOption[] =
            filteredServices?.map((service) => {
              const todayAvailability = service.service_availability?.find(
                (availability) => availability.days.includes(currentDay)
              );

              const isAvailableToday = !!todayAvailability;
              const timeSlots = todayAvailability
                ? `${formatTimeTo12Hour(
                    todayAvailability.start_time
                  )} - ${formatTimeTo12Hour(todayAvailability.end_time)}`
                : "";

              return {
                label: `${service.service}${
                  isAvailableToday
                    ? ` (${timeSlots})`
                    : " (Not available today)"
                }`,
                value: service.clinic_service_id,
                disabled: !isAvailableToday,
                service: service,
                timeSlots: timeSlots,
              };
            }) ?? [];

          return (
            <FormItem>
              <FormLabel>Preferred Service</FormLabel>
              <FormControl>
                <FormCombobox
                  options={serviceOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select..."
                  error={!!fieldState.error}
                />
              </FormControl>
              <FormMessage />
              {/* Show current day indicator and availability info */}
              <div className="text-sm text-muted-foreground space-y-1">
                <div>
                  Current day: <span className="font-medium">{currentDay}</span>
                </div>
                <div className="text-xs">
                  {serviceOptions.filter((opt) => !opt.disabled).length} of{" "}
                  {serviceOptions.length} services available today
                </div>
              </div>
            </FormItem>
          );
        }}
      />

      {/* Traveled Location */}
      <FormField
        control={form.control}
        name="traveled_location"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>
              {`Traveled for the past 21 days? (Leave this blank if did not travel)`}
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Enter location..."
                {...field}
                value={field.value || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  // Convert to sentence case: first letter uppercase, rest lowercase
                  const sentenceCase =
                    value.charAt(0).toUpperCase() +
                    value.slice(1).toLowerCase();
                  field.onChange(sentenceCase);
                }}
                className={`p-5 ${
                  fieldState.error
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Symptoms */}
      <FormField
        control={form.control}
        name="symptoms"
        render={({ field, fieldState }) => {
          const selectedSymptomIds = field.value || [];

          return (
            <FormItem>
              <FormLabel>{`Screening tools`}</FormLabel>
              {Array.isArray(getSymptomsFromST?.data) &&
                getSymptomsFromST?.data.length > 0 &&
                getSymptomsFromST?.data?.map((symps, idx) => {
                  if (symps.st_symptom.length < 1) return;
                  return (
                    <div
                      className={`border p-4 rounded-xl bg-gray-50 ${
                        fieldState.error ? "border-red-500" : ""
                      }`}
                      key={idx}
                    >
                      <FormLabel>{symps.screen_tool}</FormLabel>
                      <div className="flex gap-2 flex-wrap mt-2">
                        {symps.st_symptom.length > 0 &&
                          symps.st_symptom?.map((s) => {
                            const isSelected = selectedSymptomIds.includes(
                              s.id
                            );

                            const toggleSelection = () => {
                              const updated = isSelected
                                ? selectedSymptomIds.filter((id) => id !== s.id)
                                : [...selectedSymptomIds, s.id];
                              field.onChange(updated);
                            };

                            return (
                              <Badge
                                variant={isSelected ? "default" : "outline"}
                                key={s.id}
                                onClick={toggleSelection}
                                className="p-2 cursor-pointer"
                              >
                                {s.symptom}
                              </Badge>
                            );
                          })}
                      </div>
                    </div>
                  );
                })}

              <FormMessage />
            </FormItem>
          );
        }}
      />

      {/* New Patient Switch */}
      <FormField
        control={form.control}
        name="is_new"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center gap-2">
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormLabel>New Patient?</FormLabel>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
