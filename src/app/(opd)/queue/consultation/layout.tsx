"use client";
import ConsultationDisplay from "@/components/queue-display/consultation-display";


type ConsultationLayoutT = {
  children: React.ReactNode;
};

export default function ConsultationLayout({ children }: ConsultationLayoutT) {

  return (
    <div className="h-full w-full flex flex-col">

      <div className="grid md:grid-cols-3 w-full flex-1">
        <ConsultationDisplay />
        {children}
      </div>
    </div>
  );
}
