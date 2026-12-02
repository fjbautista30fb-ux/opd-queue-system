"use server";
import ValidateOnlineDisplay from "@/components/queue-display/validate-online-display";

type ValidateOnlineLayoutT = {
  children: React.ReactNode;
};
export default async function ValidateOnlineLayout({ children }: ValidateOnlineLayoutT) {
  return (
    <div className="h-full w-full flex">
      <div className="grid md:grid-cols-3 w-full">
        <ValidateOnlineDisplay />
        {children}
      </div>
    </div>
  );
}
