"use server";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";
import { InitialTriageFormData } from "@/schema/initial-triage-schema";
import { PatientInfoFormData } from "@/schema/patient-info-schema";
import { createClient } from "@/utils/supabase/server";
import { getPatientTypeById } from "../patient-type";
import getPatientTypePrefix from "@/lib/helper/get-patienttype-prefix";
import { QueueItem } from "@/lib/store/queue/useInitialQueueListStore";
import submitQueue from "./queue-submit";
import { updateQueueStatusById, updateQueueStatusByReg } from "./queueStatus";
import savePatientInfo from "../patient-info";

export type ITForm = InitialTriageFormData & {
  reg_id: number;
  start_time: string;
};

export type CombinedSubmissionData = {
  patientInfo: PatientInfoFormData;
  triageData: ITForm;
};

export default async function submitITForm(
  data: CombinedSubmissionData,
  serving: QueueItem | null,
  isFastLane: boolean
) {
  if (!serving) {
    throw new Error("Select patient first to serve.");
  }
  const time = getFormattedDatePH().split(" ")[1];
  const supabase = await createClient();

  const triageDataToPass = {
    ...data.triageData,
    end_time: time,
  };

  // Save both patient info and triage data in parallel
  const [patientInfoResult, triageDataResult] = await Promise.all([
    savePatientInfo(data.patientInfo),
    supabase.from("initial_triage_data").insert(triageDataToPass).single(),
  ]);
  if (patientInfoResult.error) throw patientInfoResult.error?.message;
  if (triageDataResult.error) throw triageDataResult.error?.message;
  try {
    const patientType = await getPatientTypeById(data.triageData?.patient_type);

    if (!patientType || !patientType.priority_type) {
      throw new Error("Invalid patient type.");
    }

    const ptPrefix = getPatientTypePrefix(
      isFastLane ? "FASTLANE" : patientType.priority_type
    );

    if (triageDataToPass.failed_remark !== "N/A") {
      const [updateTable, registrationResult] = await Promise.all([
        updateQueueStatusByReg(data.triageData?.reg_id, "done"),
        supabase
          .from("registration")
          .update({ status: "Terminated" })
          .eq("id", data.triageData?.reg_id),
      ]);

      if (!updateTable?.success || registrationResult?.error) {
        throw new Error("Something went wrong.");
      }
      return { ended: true };
    }

    const newQueue = await submitQueue(
      "final",
      serving,
      `T${serving.triage}-${ptPrefix}`
    );
    const { data: ref_id } = await supabase
      .from("registration")
      .select("reference_id")
      .eq("id", data.triageData.reg_id)
      .limit(1)
      .maybeSingle();

    return { newQueue, ref_id: ref_id?.reference_id };
  } catch {
    try {
      // Rollback both patient info and triage data
      const rollPatientInfo = supabase
        .from("patient_info")
        .delete()
        .eq("reg_id", serving?.registration);
      const rollTriageData = supabase
        .from("initial_triage_data")
        .delete()
        .eq("reg_id", serving?.registration);
      const rollServing = updateQueueStatusById(Number(serving.id), "serving");

      await Promise.all([rollPatientInfo, rollTriageData, rollServing]);
      throw new Error("Transaction rollback error.");
    } catch {
      throw new Error("Rollback failed.");
    }
  }
}
