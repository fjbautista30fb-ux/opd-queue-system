import PageLoading from "@/components/loading/page-loading";

export default function Loading() {
  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <PageLoading text="Please wait..." />
    </div>
  );
}
