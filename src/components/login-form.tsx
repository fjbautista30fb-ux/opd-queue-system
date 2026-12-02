// app/login/page.tsx or wherever <LoginForm /> is used
"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { X } from "lucide-react";
import { login } from "@/lib/server/actions/auth";
import { useFormStatus } from "react-dom";
import { useEffect } from "react";
import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import { useServingClinicStore } from "@/lib/store/others/servingClinic";

export function LoginForm({ ...props }: React.ComponentProps<"form">) {
  const clearTriageData = useTriageStore((s) => s.clearPersistedData);
  const resetClinic = useServingClinicStore((s) => s.resetClinic);

  // Clear triage and clinic data when login form mounts
  useEffect(() => {
    clearTriageData();
    resetClinic();
  }, [clearTriageData, resetClinic]);

  const [error, formAction] = useActionState(
    async (_prevState: unknown, formData: FormData) => {
      try {
        await login(formData);
        return null;
      } catch (err) {
        return (err as Error).message;
      }
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-6" {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Login to your account</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Enter your email below to login to your account
        </p>
      </div>

      <div className="grid gap-6">
        <div className="grid gap-3">
          <label htmlFor="email">Email</label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="m@example.com"
            required
          />
        </div>

        <div className="grid gap-3">
          <label htmlFor="password">Password</label>
          <Input id="password" name="password" type="password" required />
        </div>

        {error && (
          <Alert
            variant="destructive"
            className="bg-destructive/5 border-destructive"
          >
            <X />
            <AlertTitle>{error}</AlertTitle>
          </Alert>
        )}

        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Logging in..." : "Login"}
    </Button>
  );
}
