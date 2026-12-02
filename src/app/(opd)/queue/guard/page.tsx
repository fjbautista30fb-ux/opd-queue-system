import PageLoading from "@/components/loading/page-loading";
import dynamic from "next/dynamic";

// 🧠 Dynamically import each step component
const Step1 = dynamic(() => import("@/components/pages/queue/guard/gq-step2"), {
  loading: () => <PageLoading text="Loading Step 1" />,
  ssr: true,
});

export default async function GuardPages() {
  return <Step1 />;
}
