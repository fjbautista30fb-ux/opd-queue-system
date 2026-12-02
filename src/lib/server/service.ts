"use server";
import { ServiceFormData } from "@/schema/service-schema";
import { createClient } from "@/utils/supabase/server";

export async function getAllServices() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic_service")
    .select("*, triage(triage_id, triage_name), clinic(clinic_id, clinic)")
    .eq("status", true)
    .order("service", { ascending: true });

  if (error) throw error;
  return data;
}
export async function getAllServicesByTriage(triage_id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic_service")
    .select("*, triage(triage_id, triage_name), clinic(clinic_id, clinic)")
    .eq("status", true)
    .eq("triage_id", triage_id)
    .order("service", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getServicesByClinic(clinicId: number) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clinic_service")
    .select(
      `
      *,
      triage(*),
      clinic(*),
      service_availability(*)
    `
    )
    .eq("status", true)
    .eq("clinic_id", clinicId)
    .order("service", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
}

export async function getServicesById(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clinic_service")
    .select("*")
    .eq("status", true)
    .eq("clinic_id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createService(submittedData: ServiceFormData) {
  const supabase = await createClient();

  const { schedule_availability, ...serviceData } = submittedData;

  // 1. Create the clinic_service record
  const { data: service, error: serviceError } = await supabase
    .from("clinic_service")
    .insert([serviceData])
    .select("clinic_service_id")
    .single();

  if (serviceError) throw serviceError;

  // 2. Insert related availability if there are any
  if (schedule_availability && schedule_availability.length > 0) {
    const availabilityData = schedule_availability.map((sched) => ({
      ...sched,
      clinic_service_id: service.clinic_service_id,
    }));

    const { error: availabilityError } = await supabase
      .from("service_availability")
      .insert(availabilityData);

    if (availabilityError) throw availabilityError;
  }

  return service;
}

export async function updateService(id: number, data: ServiceFormData) {
  const supabase = await createClient();
  const { schedule_availability, ...serviceData } = data;

  // 1. Update the service base info
  const { error: serviceError } = await supabase
    .from("clinic_service")
    .update(serviceData)
    .eq("clinic_service_id", id);

  if (serviceError) throw serviceError;

  // 2. Delete old availability (to simplify update logic)
  const { error: deleteError } = await supabase
    .from("service_availability")
    .delete()
    .eq("clinic_service_id", id);

  if (deleteError) throw deleteError;

  // 3. Re-insert updated availability
  if (schedule_availability && schedule_availability.length > 0) {
    const availabilityData = schedule_availability.map((sched) => ({
      ...sched,
      clinic_service_id: id,
    }));

    const { error: insertError } = await supabase
      .from("service_availability")
      .insert(availabilityData);

    if (insertError) throw insertError;
  }

  return true;
}

export async function deleteService(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("clinic_service")
    .update({ status: false })
    .eq("clinic_service_id", id);
  if (error) throw new Error(error.message);
}
