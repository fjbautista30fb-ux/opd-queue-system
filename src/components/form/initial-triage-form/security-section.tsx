"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { SecuritySectionProps } from "./types";

export function SecuritySection({
  form,
  isPassed,
  setIsPassed,
}: SecuritySectionProps) {
  return (
    <div className="space-y-5">
      {/* Security Test Switch */}
      <FormItem className="flex flex-row items-center gap-2">
        <FormControl>
          <Switch checked={isPassed} onCheckedChange={setIsPassed} />
        </FormControl>
        <FormLabel>Passed security test?</FormLabel>
        <FormMessage />
      </FormItem>

      {/* Failed Remarks */}
      {!isPassed && (
        <FormField
          control={form.control}
          name="failed_remark"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>{`Remarks`}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Reason for not passing security test..."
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
                  required
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
}
