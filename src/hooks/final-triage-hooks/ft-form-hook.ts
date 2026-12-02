import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import {
  FinalTriageFormData,
  finalTriageSchema,
} from "@/schema/final-triage-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  getAllServicesByTriageOption,
  getAllWarningSignOption,
} from "../inital-triage-hooks/form-get-functions";

export default function useFinalFormHook(
  onSubmit: (data: FinalTriageFormData) => void,
  onConfirm?: (arg: ConfirmDialogT) => void
) {
  const [selectedClinic, setSelectedClinic] = useState<number | null>(null);
  const triageId = useTriageStore((s) => s.data?.triage_id);

  const staleTime = Infinity;

  const getServices = useQuery({
    queryKey: ["services", triageId, "form"],
    queryFn: () => getAllServicesByTriageOption(triageId ?? 0),
    staleTime,
  });

  // Filter clinics based on selected triage services
  const filteredClinics = useMemo(() => {
    if (!getServices.data) return [];
    return Array.from(
      new Map(
        getServices.data.map((item) => [item.clinic.clinic_id, item.clinic])
      ).values()
    );
  }, [getServices.data]);

  // Memoize filteredServices
  const filteredServices = useMemo(() => {
    if (!getServices.data || !selectedClinic) return [];
    return getServices.data.filter(
      (s) => s.clinic_id === selectedClinic
    );
  }, [getServices.data, selectedClinic]);

  const getSigns = useQuery({
    queryKey: ["warning-sign", "form"],
    queryFn: getAllWarningSignOption,
    staleTime,
  });

  const form = useForm<FinalTriageFormData>({
    resolver: zodResolver(finalTriageSchema),
  });

  const confirmMe = form.handleSubmit((data) => {
    onConfirm?.({
      confirmOpen: true,
      confirmType: "default",
      title: "Confirm Patient Details",
      description:
        "Are you sure all the patient details are correct? This action will save the information permanently.",
      confirmButton: "Confirm",
      confirmFunc: () => onSubmit(data),
    });
  });
  const isLoading = getServices?.isLoading;

  return {
    isLoading,
    getServices,
    getSigns,
    filteredServices,
    filteredClinics,
    setSelectedClinic,
    form,
    confirmMe,
  };
}
