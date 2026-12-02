"use client";
import PageLoading from "@/components/loading/page-loading";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllTriageOption, getAllServicesByTriageOption } from "@/hooks/inital-triage-hooks/form-get-functions";
import { useQueryActiveSession } from "@/hooks/use-active-user";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useServingClinicStore } from "@/lib/store/others/servingClinic";
import { useQuery } from "@tanstack/react-query";
import { FileQuestion, TentIcon, Stethoscope } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export function TriageOptionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const loc = useTriageStore((s) => s.data);
  const setLoc = useTriageStore((s) => s.setData);
  const { setClinic } = useServingClinicStore();

  const { user, isLoading: userLoading } = useQueryActiveSession();
  const [selectedTriage, setSelectedTriage] = useState<
    { triage_id: number; triage_name: string } | undefined
  >();
  const [selectedClinic, setSelectedClinic] = useState<number | null>(null);
  const [selectedService, setSelectedService] = useState<number | null>(null);

  // Check if user is a doctor
  const isDoctor = user?.role?.role === "DOCTOR";

  const { data: triage, isLoading: triageLoading } = useQuery({
    queryKey: ["triage", "form"],
    queryFn: getAllTriageOption,
    staleTime: Infinity,
  });

  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ["services", selectedTriage?.triage_id, "form"],
    queryFn: () => getAllServicesByTriageOption(selectedTriage?.triage_id ?? 0),
    staleTime: Infinity,
    enabled: !!selectedTriage?.triage_id,
  });

  // Filter clinics based on selected triage services
  const filteredClinics = useMemo(() => {
    if (!services) return [];
    return Array.from(
      new Map(
        services.map((item) => [item.clinic.clinic_id, item.clinic])
      ).values()
    );
  }, [services]);

  // Filter services based on selected clinic
  const filteredServices = useMemo(() => {
    if (!services || !selectedClinic) return [];
    
    return services.filter(
      (s) => s.clinic_id === selectedClinic
    );
  }, [services, selectedClinic]);

  // Get selected clinic and service details for display
  const selectedClinicDetails = useMemo(() => {
    if (!selectedClinic || !filteredClinics) return null;
    return filteredClinics.find(c => c.clinic_id === selectedClinic);
  }, [selectedClinic, filteredClinics]);

  const selectedServiceDetails = useMemo(() => {
    if (!selectedService || !filteredServices) return null;
    return filteredServices.find(s => s.clinic_service_id === selectedService);
  }, [selectedService, filteredServices]);

  const saveCurrentLocation = () => {
    if (!selectedTriage?.triage_id) {
      toast.error("Select triage first.");
      return;
    }

    if (isDoctor && !selectedClinic) {
      toast.error("Please select a clinic.");
      return;
    }

    if (isDoctor && !selectedService) {
      toast.error("Please select a service.");
      return;
    }

    const locationText = isDoctor && selectedClinicDetails 
      ? `${selectedTriage.triage_name} - ${selectedClinicDetails.clinic}`
      : selectedTriage.triage_name;
    
    // Save triage data with clinic and service info for doctors
    const triageData = {
      ...selectedTriage,
      ...(isDoctor && selectedClinicDetails && selectedServiceDetails && {
        clinic_id: selectedClinicDetails.clinic_id,
        clinic_name: selectedClinicDetails.clinic,
        clinic_code: selectedClinicDetails.clinic_code,
        service_id: selectedServiceDetails.clinic_service_id,
        service_name: selectedServiceDetails.service,
        service_code: selectedServiceDetails.service_code,
      })
    };
    
    toast.success("You are serving at " + locationText);
    setLoc(triageData);
    
    // Set clinic and service codes for queue filtering
    if (isDoctor && selectedClinicDetails && selectedServiceDetails) {
      const clinicData = {
        clinic_code: selectedClinicDetails.clinic_code,
        service_code: selectedServiceDetails.service_code || undefined,
      };
      console.log('Setting clinic data for queue filtering:', clinicData);
      console.log('Selected clinic details:', selectedClinicDetails);
      console.log('Selected service details:', selectedServiceDetails);
      setClinic(clinicData);
    }
  };

  // Show loading while user session is being determined
  if (userLoading) {
    return (
      <div className="w-full h-screen">
        <PageLoading text="Loading..." />
      </div>
    );
  }

  // If no user is authenticated, don't show anything (logout in progress)
  if (!user) {
    return null;
  }

  return loc?.triage_id !== 0 ? (
    <>{children}</>
  ) : (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            {isDoctor ? <Stethoscope className="h-6 w-6 text-blue-600" /> : <FileQuestion className="h-6 w-6 text-blue-600" />}
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Good Day{isDoctor ? ", Doctor" : ""}!
          </CardTitle>
          <CardDescription className="text-gray-600">
            {isDoctor 
              ? "Please select your triage location, clinic, and service."
              : "Please select your current location."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Triage Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Triage Location</label>
            <div className="flex flex-col gap-2">
              {!triageLoading && triage ? (
                triage.map((item, idx) => (
                  <Button
                    key={idx}
                    size="lg"
                    onClick={() => {
                      setSelectedTriage(item);
                      setSelectedClinic(null);
                      setSelectedService(null);
                    }}
                    variant={
                      selectedTriage?.triage_id === item.triage_id
                        ? "default"
                        : "outline"
                    }
                  >
                    {item.triage_name}
                  </Button>
                ))
              ) : (
                <div className="space-y-2">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              )}
            </div>
          </div>

          {/* Clinic Selection for Doctors */}
          {isDoctor && selectedTriage && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Clinic</label>
              {!servicesLoading && filteredClinics.length > 0 ? (
                <Select
                  value={selectedClinic?.toString() || ""}
                  onValueChange={(value) => {
                    setSelectedClinic(Number(value));
                    setSelectedService(null);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a clinic" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredClinics.map((clinic, idx) => (
                      <SelectItem 
                        key={idx} 
                        value={(clinic.clinic_id || "").toString()}
                      >
                        {clinic.clinic || "Unknown Clinic"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : servicesLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <p className="text-sm text-gray-500">No clinics available for this triage</p>
              )}
            </div>
          )}

          {/* Service Selection for Doctors */}
          {isDoctor && selectedClinic && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Service</label>
              {filteredServices.length > 0 ? (
                <Select
                  value={selectedService?.toString() || ""}
                  onValueChange={(value) => setSelectedService(Number(value))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredServices.map((service, idx) => (
                      <SelectItem 
                        key={idx} 
                        value={(service.clinic_service_id || "").toString()}
                      >
                        {service.service || "Unknown Service"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm text-gray-500">No services available for this clinic</p>
              )}
            </div>
          )}

          {/* Selected Clinic and Service Display for Doctors */}
          {isDoctor && selectedClinicDetails && selectedServiceDetails && (
            <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm font-medium text-blue-900">Selected Assignment:</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Clinic:</span>
                  <span className="font-medium">{selectedClinicDetails.clinic}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Clinic Code:</span>
                  <span className="font-medium">{selectedClinicDetails.clinic_code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Service:</span>
                  <span className="font-medium">{selectedServiceDetails.service}</span>
                </div>
                {selectedServiceDetails.service_code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Code:</span>
                    <span className="font-medium">{selectedServiceDetails.service_code}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <Button
            size="lg"
            className="w-full mt-6"
            onClick={saveCurrentLocation}
            disabled={!selectedTriage || (isDoctor && (!selectedClinic || !selectedService))}
          >
            <TentIcon className="mr-2 h-4 w-4" />
            Save
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
