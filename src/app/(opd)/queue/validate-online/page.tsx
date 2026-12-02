import PageLoading from "@/components/loading/page-loading";
import dynamic from "next/dynamic";

// 🧠 Dynamically import each step component
const VoqPage = dynamic(
  () => import("@/components/pages/queue/validate-online/voq-page"),
  {
    loading: () => <PageLoading text="Loading Step 1" />,
    ssr: true,
  }
);

export default async function ValidateOnlinePages() {
  return <VoqPage />;
}
