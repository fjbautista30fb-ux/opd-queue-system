"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HisDataFormData, hisDataSchema } from "@/schema/his-data-schema";
import { useState } from "react";

interface HisRegistrationFormProps {
  onSubmit: (data: HisDataFormData) => void;
  loading?: boolean;
  regId: number;
}

export function HisRegistrationForm({ onSubmit, loading, regId }: HisRegistrationFormProps) {
  const [hasPreviousRecord, setHasPreviousRecord] = useState<boolean>(false);
  const [isDuplicated, setIsDuplicated] = useState<boolean>(false);

  const form = useForm<HisDataFormData>({
    resolver: zodResolver(hisDataSchema),
    defaultValues: {
      reg_id: regId,
      hospital_number: "",
      is_duplicated: false,
      has_previous_record: false,
    },
  });

  const handleSubmit = (data: HisDataFormData) => {
    const formData = {
      ...data,
      reg_id: regId,
      has_previous_record: hasPreviousRecord,
      is_duplicated: isDuplicated,
    };
    onSubmit(formData);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-xl font-bold">HIS Registration</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Has Previous HIS OPD Record */}
          <div className="space-y-3">
            <Label className="text-base font-medium">
              Has previous HIS OPD Record?
            </Label>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="has-record"
                checked={hasPreviousRecord}
                onCheckedChange={(checked) => setHasPreviousRecord(checked as boolean)}
              />
              <Label htmlFor="has-record">Yes, patient has previous HIS OPD record</Label>
            </div>
          </div>

          {/* Hospital/Patient Number */}
          {hasPreviousRecord && (
            <div className="space-y-3">
              <Label htmlFor="hospital_number" className="text-base font-medium">
                Hospital/Patient Number
              </Label>
              <Input
                id="hospital_number"
                placeholder="Enter hospital/patient number"
                {...form.register("hospital_number")}
                className="w-full"
              />
            </div>
          )}

          {/* Duplicated Record */}
          <div className="space-y-3">
            <Label className="text-base font-medium">
              Duplicated Record?
            </Label>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="duplicated"
                checked={isDuplicated}
                onCheckedChange={(checked) => setIsDuplicated(checked as boolean)}
              />
              <Label htmlFor="duplicated">Yes, this is a duplicated record</Label>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save & Proceed to Vital Signs"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 