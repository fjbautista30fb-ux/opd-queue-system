"use server";
import VitalSignDisplay from "@/components/queue-display/vital-sign-display";

type VitalSignLayoutT = {
  children: React.ReactNode;
};
export default async function VitalSignLayout({ children }: VitalSignLayoutT) {
  return (
    <div className="h-full w-full flex">
      <div className="grid md:grid-cols-3 w-full">
        <VitalSignDisplay />
        {children}
      </div>
    </div>
  );
}
