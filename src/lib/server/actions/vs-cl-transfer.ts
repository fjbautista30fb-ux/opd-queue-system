"use server";

import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { ServingT } from "@/lib/store/serving/useInitialServing";
import { createClient } from "@/utils/supabase/server";
import { getLatestQueueNumberByPriority } from "@/lib/server/queue/getLatestQueueNum";

export const vsDone = async (serving: ServingT) => {
  const time = getFormattedDatePH().split(" ")[1]; // Extract formatted end time

  const supabase = await createClient();

  // Prepare insert for vital_sign_data
  const insertVitalSigns = supabase
    .from("vital_sign_data")
    .insert({
      start_time: serving.start_time,
      end_time: time,
      reg_id: serving.registration,
    })
    .select();

  // Prepare insert into queue (for clinic step)
  const updateVsQueue = supabase
    .from("queue")
    .update({ status: "done" })
    .eq("id", serving.id)
    .select();

  // Get recommended clinic and service from final_triage_data
  const getFinalTriageData = supabase
    .from("final_triage_data")
    .select("recommended_clinic, recommended_service")
    .eq("reg_id", serving.registration)
    .limit(1)
    .maybeSingle();

  // Run initial operations
  const [vsData, updateVs, finalTriageData] = await Promise.all([
    insertVitalSigns,
    updateVsQueue,
    getFinalTriageData,
  ]);

  // Handle errors for initial operations
  if (vsData.error || updateVs.error || finalTriageData.error) {
    console.error("Supabase error:", {
      vital_sign_error: vsData.error,
      update_error: updateVs.error,
      final_triage_error: finalTriageData.error,
    });
    if (vsData.data?.[0]?.id) {
      await supabase
        .from("vital_sign_data")
        .delete()
        .eq("id", vsData.data[0].id);
    }
    return {
      error: "Server error, unable to save vital signs data.",
    };
  }

  if (!finalTriageData.data) {
    return {
      error: "No final triage data found for this registration.",
    };
  }

  // Get clinic_code and service_code
  const getClinicCode = supabase
    .from("clinic")
    .select("clinic_code")
    .eq("clinic_id", finalTriageData.data.recommended_clinic)
    .single();

  const getServiceCode = supabase
    .from("clinic_service")
    .select("service_code")
    .eq("clinic_service_id", finalTriageData.data.recommended_service)
    .single();

  const [clinicData, serviceData] = await Promise.all([getClinicCode, getServiceCode]);

  if (clinicData.error || serviceData.error) {
    console.error("Clinic/Service fetch error:", {
      clinic_error: clinicData.error,
      service_error: serviceData.error,
    });
    return {
      error: "Unable to fetch clinic or service information.",
    };
  }

  // Extract components from current queue code
  // Format: T{triage_id}-{prefix}-VS-{sequence}
  const queueCodeParts = serving.queue_code.split("-");
  const triageId = queueCodeParts[0]; // T1, T2, etc.
  const prefix = queueCodeParts[1]; // OA, WI, etc.
  
  // Create clinic service code by combining clinic_code and service_code
  const clinicServiceCode = `${clinicData.data.clinic_code}${serviceData.data.service_code}`;

  // Get the next sequence number for clinic step
  const clinicPrefix = `${triageId}-${prefix}-${clinicServiceCode}`;
  const nextSequence = await getLatestQueueNumberByPriority(
    clinicPrefix,
    serving.triage,
    "clinic"
  );

  // Generate new queue code for clinic step
  const newQueueCode = `${triageId}-${prefix}-${clinicServiceCode}-${(nextSequence || 0) + 1}`;

  const insertQueue = supabase
    .from("queue")
    .insert({
      date: serving.date,
      queue_code: newQueueCode,
      registration: serving.registration,
      triage: serving.triage,
      step: "clinic",
      status: "waiting",
      served_by: null,
    })
    .select();

  // Fetch reference ID from registration
  const getReference = supabase
    .from("registration")
    .select("reference_id")
    .eq("id", serving.registration)
    .limit(1)
    .maybeSingle();

  // Run final operations
  const [vsQueue, vsRef] = await Promise.all([insertQueue, getReference]);

  // Handle errors for final operations
  if (vsQueue.error || vsRef.error) {
    console.error("Final operations error:", {
      queue_error: vsQueue.error,
      reference_error: vsRef.error,
    });
    return {
      error: "Server error, unable to save clinic queue data.",
    };
  }

  return {
    data: vsData.data,
    queue_data: vsQueue.data,
    ref_id: vsRef.data?.reference_id,
  };
};
