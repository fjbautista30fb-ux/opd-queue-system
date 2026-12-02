import { LoginForm } from "@/components/login-form";
import Image from "next/image";
import { Stethoscope } from "lucide-react";
export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
            <Stethoscope className="size-5" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">OPD</span>
            <span className="truncate text-xs">Queueing System</span>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          loading="lazy"
          src="/vercel.svg"
          alt="Image"
          width={80}
          height={80}
        />
      </div>
    </div>
  );
}
