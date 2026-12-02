"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FormActionsProps } from "./types";

export function FormActions({
  form,
  hasStoredData,
  clearFormData,
}: FormActionsProps) {
  return (
    <div className="flex flex-col gap-3 w-full pt-7">
      <Button
        type="submit"
        size="lg"
        disabled={form.formState.isSubmitting}
        className="p-6 cursor-pointer"
      >
        {form.formState.isSubmitting ? "⏳ Saving..." : "Save Patient Details"}
      </Button>

      {/* Manual Clear Button */}
      {hasStoredData && (
        <div className="flex justify-center pt-1">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="text-muted-foreground hover:text-destructive w-full p-6"
              >
                🗑️ Clear Stored Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear Form Data</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to clear all stored form data? This
                  action cannot be undone and you will need to re-enter all
                  information.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    clearFormData();
                    // Reset form to empty values instead of default values
                    form.reset({
                      firstname: "",
                      middlename: "",
                      lastname: "",
                      extensionname: "",
                      birthdate: "",
                      sex: undefined,
                      mobile_number: "",
                      chief_complaint: "",
                      start_time: "",
                      patient_type: undefined,
                      preferred_clinic: undefined,
                      preferred_service: undefined,
                      is_new: true,
                      traveled_location: "",
                      symptoms: [],
                      failed_remark: "",
                    });
                  }}
                >
                  Clear Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
}
