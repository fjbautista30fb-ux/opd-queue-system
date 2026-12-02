"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PatientInfoSectionProps } from "./types";

export function PatientInfoSection({ form }: PatientInfoSectionProps) {
  // Calculate age from birthdate
  const calculateAge = (birthDate: string) => {
    if (!birthDate) return "";
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age > 0 ? `${age} years old` : "";
  };

  return (
    <div className="space-y-5">
      <h3 className="text-lg font-semibold border-b pb-2">
        Patient Information
      </h3>

      {/* Name Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="firstname"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>First Name *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter first name..."
                  {...field}
                  value={field.value?.toUpperCase() || ""}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className={
                    fieldState.error
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="middlename"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Middle Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter middle name..."
                  {...field}
                  value={field.value?.toUpperCase() || ""}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className={
                    fieldState.error
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="lastname"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Last Name *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter last name..."
                  {...field}
                  value={field.value?.toUpperCase() || ""}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className={
                    fieldState.error
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="extensionname"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Extension Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., Jr., Sr., III"
                  {...field}
                  value={field.value?.toUpperCase() || ""}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  className={
                    fieldState.error
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Birthdate and Sex */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="birthdate"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Birthdate *</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  className={
                    fieldState.error
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name="birthdate"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Age</FormLabel>
                <FormControl>
                  <Input
                    value={calculateAge(field.value || "")}
                    placeholder="Age will appear here"
                    readOnly
                    className={`bg-gray-50 ${
                      fieldState.error ? "border-red-500" : ""
                    }`}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sex"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Sex *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger
                      className={
                        fieldState.error
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }
                    >
                      <SelectValue placeholder="Select sex..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Mobile Number */}
      <FormField
        control={form.control}
        name="mobile_number"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Mobile Number</FormLabel>
            <FormControl>
              <Input
                placeholder="09XXXXXXXXX"
                {...field}
                value={field.value || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  // Only allow numbers and limit to 11 digits
                  const numericValue = value.replace(/\D/g, "").slice(0, 11);
                  field.onChange(numericValue);
                }}
                maxLength={11}
                className={
                  fieldState.error
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Chief Complaint */}
      <FormField
        control={form.control}
        name="chief_complaint"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Chief Complaint</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Enter chief complaint..."
                {...field}
                className={
                  fieldState.error
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
