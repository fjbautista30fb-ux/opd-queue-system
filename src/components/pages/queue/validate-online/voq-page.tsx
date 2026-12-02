"use client";
import { Card, CardContent, CardHeader, CardTitle } from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Button } from "../../../ui/button";
import { Label } from "../../../ui/label";
import { User, Calendar, CheckCircle, FileText } from "lucide-react";
import { FormCombobox } from "../../../form/combobox";
import { useValidateOnlinePage } from "@/hooks/validate-online-hooks/useValidateOnlinePage";
import { NewQueuePreview } from "@/components/card/new-queue-preview";

export default function ValidateOnlinePage() {
  const {
    selectedItem,
    validationStatus,
    isSubmitting,
    selectedClinic,
    selectedService,
    successModalDetails,
    filteredClinics,
    serviceOptions,
    currentDay,
    availableServicesCount,
    totalServicesCount,
    handleApprove,
    handleClear,
    handleClinicChange,
    handleServiceChange,
  } = useValidateOnlinePage();

  if (!selectedItem) {
    return (
      <div className="w-full mx-auto bg-white space-y-3 p-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Validate Online Patient
          </h2>
          <p className="text-gray-600">
            Select a patient from the queue to begin validation
          </p>
        </div>

        <Card className="border-dashed border-2 border-gray-200">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-500 mb-2">
              No Patient Selected
            </h3>
            <p className="text-gray-400 text-center max-w-md">
              Please select a patient from the validate online queue to begin
              the validation process.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-4 bg-background col-span-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Validate Online Patient
          </h2>
          <p className="text-gray-600">
            Review and validate patient information for online consultation
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleClear}
          className="text-gray-600 hover:text-gray-800"
        >
          Clear Selection
        </Button>
      </div>

      {/* Patient Information Card */}
      <Card className="border-2 border-primary/20 bg-primary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-primary">
              Patient Information
            </CardTitle>
            <Badge
              variant="outline"
              className={`${
                selectedItem.status === "waiting"
                  ? "text-primary border-primary/20 bg-primary/10"
                  : selectedItem.status === "serving"
                  ? "text-green-600 border-green-200 bg-green-50"
                  : "text-gray-600 border-gray-200 bg-gray-50"
              } font-medium`}
            >
              {selectedItem.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Queue Code
              </Label>
              <div className="flex items-center space-x-2 p-2 bg-white rounded border">
                <FileText className="h-4 w-4 text-gray-400" />
                <span className="font-mono text-gray-900">
                  {selectedItem.queue_code}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Date</Label>
              <div className="flex items-center space-x-2 p-2 bg-white rounded border">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-900">
                  {selectedItem.date
                    ? new Date(selectedItem.date).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validation Form */}
      {successModalDetails ? (
        <NewQueuePreview
          ticketProps={successModalDetails}
          newPatientFunc={handleClear}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Validation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Clinic Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Clinic
              </Label>
              <FormCombobox
                options={
                  filteredClinics?.map((c) => ({
                    label: c.clinic,
                    value: c.clinic_id,
                  })) ?? []
                }
                value={selectedClinic ?? undefined}
                onChange={handleClinicChange}
                placeholder="Select clinic..."
              />
            </div>

            {/* Service Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Preferred Service
              </Label>
              <FormCombobox
                options={serviceOptions}
                value={selectedService ?? undefined}
                onChange={handleServiceChange}
                placeholder="Select service..."
              />
              {/* Show current day indicator and availability info */}
              <div className="text-sm text-muted-foreground space-y-1">
                <div>
                  Current day: <span className="font-medium">{currentDay}</span>
                </div>
                <div className="text-xs">
                  {availableServicesCount} of {totalServicesCount} services
                  available today
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={handleClear}
                disabled={isSubmitting}
                className="text-gray-600 hover:text-gray-800"
              >
                Cancel
              </Button>

              <Button
                onClick={handleApprove}
                disabled={isSubmitting || validationStatus !== "pending"}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
