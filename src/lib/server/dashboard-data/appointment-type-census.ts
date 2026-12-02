import { createClient } from "@/utils/supabase/client";

type AppointmentType = "Walk In" | "Online";

interface Registration {
  date: string;
  appointment_type: AppointmentType;
}

interface GroupedCount {
  [date: string]: {
    date: string;
    walkin: number;
    online: number;
  };
}

export interface AppointmentData {
  date: string;
  walkin: number;
  online: number;
}

export default async function apptTypeCensus(): Promise<AppointmentData[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("registration")
    .select("date, appointment_type");

  if (error || !data) {
    throw new Error("Error fetching data from Supabase: " + error?.message);
  }

  const grouped: GroupedCount = {};

  data.forEach(({ date, appointment_type }: Registration) => {
    const d = date; // Extract just the date part

    if (!grouped[d]) {
      grouped[d] = { date: d, walkin: 0, online: 0 };
    }

    if (appointment_type === "Walk In") {
      grouped[d].walkin += 1;
    } else if (appointment_type === "Online") {
      grouped[d].online += 1;
    }
  });

  return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
}
