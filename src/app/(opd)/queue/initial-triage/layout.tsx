"use server";
import InitialTriageDisplay from "@/components/queue-display/initial-triage-display";

type InitialTriageLayoutT = {
  children: React.ReactNode;
};
export default async function InitialTriageLayout({ children }: InitialTriageLayoutT) {
  return (
    <div className="h-full w-full flex">
      <div className="grid md:grid-cols-3 w-full">
        <InitialTriageDisplay />
        {children}
      </div>
    </div>
  );
}
