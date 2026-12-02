"use server";
import OpdHisDisplay from "@/components/queue-display/opd-his-display";

type OpdHisLayoutT = {
  children: React.ReactNode;
};
export default async function OpdHisLayout({ children }: OpdHisLayoutT) {
  return (
    <div className="h-full w-full flex">
      <div className="grid md:grid-cols-3 w-full">
        <OpdHisDisplay />
        {children}
      </div>
    </div>
  );
} 