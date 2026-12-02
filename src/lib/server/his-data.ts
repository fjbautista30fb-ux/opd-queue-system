"use server";

import { createClient } from "@/utils/supabase/server";
import { HisDataFormData } from "@/schema/his-data-schema";
import { getFormattedDatePH } from "@/lib/helper/get-timedate-ph";

export default async function saveHisData(data: HisDataFormData) {
  const supabase = await createClient();
  const time = getFormattedDatePH().split(" ")[1];

  const dataToSave = {
    ...data,
    hospital_number: data.hospital_number || null, // Ensure null if empty
    time,
  };

  const { data: result, error } = await supabase
    .from("his_data")
    .insert(dataToSave)
    .select()
    .single();

  if (error) {
    // Handle unique constraint violation specifically
    if (error.message.includes("duplicate key value violates unique constraint")) {
      throw new Error("Hospital number already exists in the system. Please check if this patient has already been registered.");
    }
    throw new Error(`Failed to save HIS data: ${error.message}`);
  }

  return result;
} 