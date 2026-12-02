"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, Phone, FileText } from "lucide-react";
import { getPatientInfoByRegId } from "@/lib/server/patient-info";
import { PatientInfoT } from "@/schema/patient-info-schema";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import PageLoading from "@/components/loading/page-loading";

interface PatientReviewFormProps {
  currentServing: QueueItem | null;
  loading?: boolean;
}

export default function PatientReviewForm({
  currentServing,
}: PatientReviewFormProps) {
  const [patientInfo, setPatientInfo] = useState<PatientInfoT | null>(null);
  const [fetchingPatient, setFetchingPatient] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatientInfo = async () => {
      if (!currentServing?.registration) {
        setError("No registration ID available");
        return;
      }

      setFetchingPatient(true);
      setError(null);

      try {
        const data = await getPatientInfoByRegId(currentServing.registration);
        if (data) {
          setPatientInfo(data);
        } else {
          setError("Patient information not found");
        }
      } catch (err) {
        setError("Failed to fetch patient information");
        console.error("Error fetching patient info:", err);
      } finally {
        setFetchingPatient(false);
      }
    };

    if (currentServing) {
      fetchPatientInfo();
    }
  }, [currentServing]);

  const formatName = (patient: PatientInfoT) => {
    const parts = [
      patient.lastname?.toUpperCase(),
      patient.firstname,
      patient.middlename,
      patient.extensionname,
    ].filter(Boolean);
    return parts.join(" ");
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const calculateAge = (birthdate: string) => {
    try {
      const birth = new Date(birthdate);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      
      return age;
    } catch {
      return "N/A";
    }
  };

  if (!currentServing) {
    return null;
  }

  return (
    <Card className="w-full">
             <CardHeader className="space-y-0 pb-4">
         <CardTitle className="text-xl font-bold">
           Patient Review - {currentServing.queue_code}
         </CardTitle>
       </CardHeader>
        
                 <CardContent className="space-y-6">
           {fetchingPatient ? (
             <PageLoading text="Loading patient information..." />
           ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-500 mb-2">
                <FileText className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium">{error}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Registration ID: {currentServing.registration}
              </p>
            </div>
          ) : patientInfo ? (
            <div className="space-y-6">
              {/* Patient Basic Information */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Patient Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Full Name
                    </label>
                    <p className="text-base font-medium">
                      {formatName(patientInfo)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Sex
                    </label>
                    <p className="text-base capitalize">
                      {patientInfo.sex}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Birth Date
                    </label>
                    <p className="text-base">
                      {formatDate(patientInfo.birthdate)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Age
                    </label>
                    <p className="text-base">
                      {calculateAge(patientInfo.birthdate)} years old
                    </p>
                  </div>
                  
                  {patientInfo.mobile_number && (
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        Mobile Number
                      </label>
                      <p className="text-base flex items-center">
                        <Phone className="h-4 w-4 mr-2" />
                        {patientInfo.mobile_number}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chief Complaint */}
              {patientInfo.chief_complaint && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Chief Complaint</h3>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <p className="text-sm leading-relaxed">
                      {patientInfo.chief_complaint}
                    </p>
                  </div>
                </div>
              )}

              {/* Registration Details */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Registration Details</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    Reg ID: {patientInfo.reg_id}
                  </Badge>
                  <Badge variant="outline">
                    Queue: {currentServing.queue_code}
                  </Badge>
                </div>
              </div>
            </div>
                     ) : null}
          </CardContent>
        </Card>
   );
 } 