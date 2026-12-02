import PageLoading from "@/components/loading/page-loading";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { MessageCircleWarning } from "lucide-react";
import dynamic from "next/dynamic";

interface FinalTriagePagesProps {
  params: Promise<{
    step: string;
  }>;
}

// 🧠 Dynamically import each step component
const Step1 = dynamic(
  () => import("@/components/pages/queue/final-triaging/ftq-step2"),
  {
    loading: () => <PageLoading text="Loading Step 1" />,
    ssr: true,
  }
);

const Step2 = dynamic(
  () => import("@/components/pages/queue/final-triaging/ftq-step3"),
  {
    loading: () => <PageLoading text="Loading Step 2" />,
    ssr: true,
  }
);
const Step3 = dynamic(
  () => import("@/components/pages/queue/final-triaging/ftq-step4"),
  {
    loading: () => <PageLoading text="Loading Step 3" />,
    ssr: true,
  }
);

export default async function FinalTriagePages({
  params,
}: FinalTriagePagesProps) {
  const stepNumber = Number((await params).step);

  switch (stepNumber) {
    case 1:
      return <Step1 />;
    case 2:
      return <Step2 />;
    case 3:
      return <Step3 />;
    default:
      return (
        <Alert
          variant="destructive"
          className="bg-destructive/5 border-destructive"
        >
          <MessageCircleWarning />
          <AlertTitle>Invalid Route</AlertTitle>
        </Alert>
      );
  }
}
