// components/toggle-user-button.tsx
"use client";

import { toggleUserStatus } from "@/lib/server/actions/update-user-status";
import { useActionState } from "react";
import { Button } from "../ui/button";

type Props = {
  userId: string;
  isActive: boolean;
};

export default function ToggleUserButton({ userId, isActive }: Props) {
  const [state, formAction] = useActionState(toggleUserStatus, null);

  return (
    <form action={formAction}>
      <input type="hidden" name="userId" value={userId} />
      <input
        type="hidden"
        name="is_active"
        value={isActive ? "true" : "false"}
      />
      <Button
        type="submit"
        size="lg"
        variant={isActive ? "destructive" : "default"}
      >
        {isActive ? "Disable" : "Activate"}
      </Button>
      {state?.error && (
        <p className="text-xs text-red-500 mt-1">{state.error}</p>
      )}
    </form>
  );
}
