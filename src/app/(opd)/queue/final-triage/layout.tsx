"use server";
import FinalTriageDisplay from "@/components/queue-display/final-triage-display";

type FinalTriageLayoutT = {
  children: React.ReactNode;
};
export default async function FinalTriageLayout({ children }: FinalTriageLayoutT) {
  return (
    <div className="h-full w-full flex">
      <div className="grid md:grid-cols-3 w-full">
        <FinalTriageDisplay />
        {children}
      </div>
    </div>
  );
}
