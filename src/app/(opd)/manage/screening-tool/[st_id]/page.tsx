import STSymptomPage from "@/components/pages/manage/manage-st-symptom";

interface StidP {
  params: Promise<{
    st_id: string;
  }>;
}
export default async function Page({ params }: StidP) {
  const st_id = Number((await params).st_id);

  return <STSymptomPage st_id={st_id} />;
}
