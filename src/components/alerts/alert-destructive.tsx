import { LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import React from "react";
import { Button } from "../ui/button";

type AlertDestructiveT = {
  icon: LucideIcon;
  title: string;
  desc: string;
  btnName?: string;
  action?: () => void;
};

export default function AlertDestructive({
  icon,
  title,
  desc,
  btnName,
  action,
}: AlertDestructiveT) {
  return (
    <Alert variant="destructive">
      {React.createElement(icon)}
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        {desc}
        {btnName && action && (
          <Button variant="outline" onClick={action} className="mt-3">
            {btnName}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
