"use client";

import { Bell, ChevronsUpDown, Key, LogOut, LogOutIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { ActiveUser } from "@/hooks/use-active-user";
import Link from "next/link";
import { Skeleton } from "./ui/skeleton";
import { Button } from "./ui/button";
import { useSignOutUser } from "@/hooks/auth/sign-out";
import { ConfirmDialog } from "./alerts/alert-confirmation";
import { useState } from "react";
import { ChangePassword } from "./dialog/change-password";

interface NavUserProps {
  user: ActiveUser | null | undefined; // Accepts all possible states
  isLoading: boolean;
  isError: boolean;
}

export function NavUser({ user, isLoading, isError }: NavUserProps) {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [openChangePass, setOpenChangePass] = useState<boolean>(false);
  const signOutUser = useSignOutUser();
  if (isLoading)
    return (
      <div className="p-4 flex items-center gap-2">
        <Skeleton className="w-8 h-8 rounded-full bg-gray-200" />
        <Skeleton className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  if (!user || isError)
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <Link href="/login" passHref>
            <Button className="w-full" size="lg">
              Login <LogOutIcon />
            </Button>
          </Link>
        </SidebarMenuItem>
      </SidebarMenu>
    );

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src="/globe.svg" />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">
                    {user.user_metadata.name}
                  </span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src="/globe.svg" />
                    <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {user.user_metadata.name}
                    </span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Bell />
                  Notifications
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setOpenChangePass(true)}>
                  <Key />
                  Change Password
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOutUser}>
                <LogOut />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      <ConfirmDialog
        confirmOpen={confirmLogout}
        confirmType="destructive"
        setConfirmOpen={setConfirmLogout}
        title="Leaving the system?"
        description="Are you sure you want to logout?"
        confirmButton="Logout"
        confirmFunc={async () => {
          await signOutUser();
        }}
      />
      <ChangePassword open={openChangePass} setOpen={setOpenChangePass} />
    </>
  );
}
