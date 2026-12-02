import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export type ConfirmDialogT = {
  confirmOpen: boolean;
  confirmType?: "default" | "destructive";
  setConfirmOpen?: (b: boolean) => void;
  title?: string | undefined;
  description?: string | undefined;
  confirmButton?: string | undefined;
  confirmFunc?: () => Promise<void> | void | undefined;
};

export function ConfirmDialog({
  confirmOpen,
  confirmType,
  setConfirmOpen,
  title,
  description,
  confirmButton,
  confirmFunc,
}: ConfirmDialogT) {
  return (
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen ?? (() => {})}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button onClick={confirmFunc} variant={confirmType}>
            {confirmButton}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
