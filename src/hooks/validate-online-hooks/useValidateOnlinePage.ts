import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useValidateOnlineStore } from "@/lib/store/others/useValidateOnlineStore";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { getAllServicesByTriageOption } from "@/hooks/inital-triage-hooks/form-get-functions";
import { formatTime } from "@/lib/helper/time-format";
import { approveOnlineValidation } from "@/lib/server/queue/online-validation";
import { ActiveUser, useQueryActiveSession } from "../use-active-user";
import { TicketProps } from "@/components/card/new-queue-preview";
import { toast } from "sonner";

export type ValidationStatus = "pending" | "approved" | "rejected";

export function useValidateOnlinePage() {
  const { selectedItem, clearSelectedItem } = useValidateOnlineStore();
  const locationTriage = useTriageStore((s) => s.data);
  const { user } = useQueryActiveSession();
  // Form state
  const [validationStatus, setValidationStatus] =
    useState<ValidationStatus>("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState<number | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [successModalDetails, setSuccessModalDetails] =
    useState<TicketProps | null>(null);

  // Data fetching
  const staleTime = Infinity;
  const getServices = useQuery({
    queryKey: ["services", locationTriage?.triage_id, "form"],
    queryFn: () => getAllServicesByTriageOption(locationTriage?.triage_id ?? 0),
    staleTime,
  });

  // Computed values
  const filteredClinics = Array.from(
    new Map(
      getServices?.data?.map((item) => [item.clinic.clinic_id, item.clinic])
    ).values()
  );

  const filteredServices = getServices?.data?.filter(
    (s) =>
      s.clinic.clinic_code === selectedClinic &&
      s.triage_id === locationTriage?.triage_id
  );

  // Get current day for service availability
  const currentDay = new Date().toLocaleDateString("en-US", {
    weekday: "short",
  });

  // Service options with availability
  const serviceOptions =
    filteredServices?.map((service) => {
      const todayAvailability = service.service_availability?.find(
        (availability: {
          days: string[];
          start_time?: string;
          end_time?: string;
        }) => availability.days.includes(currentDay)
      );

      const isAvailableToday = !!todayAvailability;
      const timeSlots = todayAvailability
        ? `${formatTime(todayAvailability.start_time)} - ${formatTime(
            todayAvailability.end_time
          )}`
        : "";

      return {
        label: `${service.service}${
          isAvailableToday ? ` (${timeSlots})` : " (Not available today)"
        }`,
        value: service.clinic_service_id,
        disabled: !isAvailableToday,
        service: service,
        timeSlots: timeSlots,
      };
    }) ?? [];

  // Actions
  const handleApprove = async () => {
    if (!selectedItem) {
      toast.error("Please select a patient");
      return;
    }
    if (!selectedClinic || !selectedService) {
      toast.error("Please select a clinic and service");
      return;
    }
    if (selectedItem.status === "done") {
      toast.error("This patient queue was already served.");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Implement approval logic
      const res = await approveOnlineValidation({
        clinic_id: selectedClinic ?? 0,
        service_id: selectedService ?? 0,
        currentServing: selectedItem,
        user: user as ActiveUser,
      });
      if (res) {
        setSuccessModalDetails({
          id: res?.newQueue?.id,
          ref_id: res?.ref_id,
          ticketNumber: res?.newQueue?.queue_code,
          serviceName: "Online Validation",
          date: res?.newQueue?.date,
        });
      }
      setValidationStatus("approved");
    } catch (error) {
      console.error("Error approving:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    clearSelectedItem();
    setValidationStatus("pending");
    setSelectedClinic(null);
    setSelectedService(null);
    setSuccessModalDetails(null);
  };

  const handleClinicChange = (value: number | string) => {
    const numericValue =
      typeof value === "string" ? parseInt(value, 10) : value;
    setSelectedClinic(numericValue);
    setSelectedService(null); // Reset service when clinic changes
  };

  const handleServiceChange = (value: number | string) => {
    const numericValue =
      typeof value === "string" ? parseInt(value, 10) : value;
    setSelectedService(numericValue);
  };

  // Computed values for UI
  const availableServicesCount = serviceOptions.filter(
    (opt) => !opt.disabled
  ).length;
  const totalServicesCount = serviceOptions.length;

  return {
    // State
    selectedItem,
    validationStatus,
    isSubmitting,
    selectedClinic,
    selectedService,
    successModalDetails,

    // Data
    filteredClinics,
    serviceOptions,
    currentDay,
    availableServicesCount,
    totalServicesCount,

    // Actions
    handleApprove,
    handleClear,
    handleClinicChange,
    handleServiceChange,

    // Loading state
    isLoading: getServices.isLoading,
  };
}
