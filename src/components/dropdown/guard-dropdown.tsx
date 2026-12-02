import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Cog, Key, LogOut } from "lucide-react";
import { useState } from "react";
import { ChangePassword } from "../dialog/change-password";

export function GuardDropDown({ openConfirm }: { openConfirm: () => void }) {
  const [openChangePass, setOpenChangePass] = useState<boolean>(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="absolute top-5 left-5">
            <Cog />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="start">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setOpenChangePass(true)}>
              <Key />
              Change Password
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />

          <DropdownMenuItem className="bg-destructive/20" onClick={openConfirm}>
            <LogOut className="text-destructive" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangePassword open={openChangePass} setOpen={setOpenChangePass} />
    </>
  );
}
