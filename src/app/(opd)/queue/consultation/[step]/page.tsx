"use server";
import PageLoading from "@/components/loading/page-loading";
import dynamic from "next/dynamic";

interface VitalSignPagesProps {
  params: Promise<{
    step: string;
  }>;
}

const Step1 = dynamic(
  () => import("@/components/pages/queue/consultation/ccq-step1"),
  {
    loading: () => <PageLoading text="Loading Step 1" />,
    ssr: true,
  }
);
const Step2 = dynamic(
  () => import("@/components/pages/queue/consultation/ccq-step2"),
  {
    loading: () => <PageLoading text="Loading Step 1" />,
    ssr: true,
  }
);

export default async function VitalSignPages({ params }: VitalSignPagesProps) {
  const stepNumber = Number((await params).step);

  switch (stepNumber) {
    case 1:
      return <Step1 />;
    case 2:
      return <Step2 />;
    default:
      return <div>Invalid step</div>;
  }
}
