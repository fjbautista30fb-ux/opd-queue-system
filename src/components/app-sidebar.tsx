"use client";

import * as React from "react";
import {
  Hospital,
  IdCard,
  LayoutDashboardIcon,
  LifeBuoy,
  Send,
  Shield,
  SquareStackIcon,
  Stethoscope,
  User,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
// Assuming NavUser is adjusted to handle null/undefined user or you'll conditionally render
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavManagement } from "./nav-management";
import { useQueryActiveSession } from "@/hooks/use-active-user"; // Make sure this hook returns `ActiveUser | null` or `ActiveUser | undefined` for `user`
import { SidebarSkeleton } from "./loading/sidebar-loading";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboardIcon,
    },
    {
      title: "Queue",
      url: "#",
      icon: SquareStackIcon,
      isActive: false,
      items: [
        {
          title: "Guard",
          url: "/queue/guard",
          allowed_permissions: ["entrance queue"],
        },
        {
          title: "Initial Triaging",
          url: "/queue/initial-triage",
          allowed_permissions: ["initial triage queue"],
        },
        {
          title: "Final Triaging",
          url: "/queue/final-triage",
          allowed_permissions: ["final triage queue"],
        },
        {
          title: "HIS Registration",
          url: "/queue/opd-his",
          allowed_permissions: ["vital sign queue"],
        },
        {
          title: "Online Appointments",
          url: "/queue/validate-online",
          allowed_permissions: ["vital sign queue"],
        },
        {
          title: "Vital Signs",
          url: "/queue/vital-signs",
          allowed_permissions: ["vital sign queue"],
        },
        {
          title: "Consultation",
          url: "/queue/consultation",
          allowed_permissions: ["clinic queue"],
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
  management: [
    {
      name: "Roles",
      url: "/manage/role",
      icon: Shield,
      items: [],
    },
    {
      name: "Users",
      url: "/manage/user",
      icon: User,
    },
    {
      name: "Hospital",
      url: "#",
      icon: Hospital,
      isActive: false,
      sub: [
        {
          title: "Triage",
          url: "/manage/triage",
        },
        {
          title: "Clinic",
          url: "/manage/clinic",
        },
      ],
    },
    {
      name: "Patient",
      url: "#",
      icon: IdCard,
      isActive: false,
      sub: [
        {
          title: "Patient Status",
          url: "/manage/patient-status",
        },
        {
          title: "Patient Type",
          url: "/manage/patient-type",
        },
        {
          title: "Health Declaration",
          url: "/manage/health-declaration",
        },
        {
          title: "Warning Sign",
          url: "/manage/warning-sign",
        },
        {
          title: "Screening Tool",
          url: "/manage/screening-tool",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // `user` can be `ActiveUser | null | undefined` here
  const { user, isLoading, isError } = useQueryActiveSession();

  const pathname = usePathname();

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
                <Stethoscope className="size-5" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">OPD</span>
                <span className="truncate text-xs">Queueing System</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {isLoading ? (
          // Render the shadcn/ui based skeleton loader when loading
          <SidebarSkeleton />
        ) : isError ? (
          // Error State
          <div className="flex h-full items-center justify-center p-4 text-center text-red-500">
            Failed to load user data. Please try again.
          </div>
        ) : user ? (
          // Content when user is loaded
          <>
            <NavMain
              pathname={pathname}
              items={data.navMain}
              userPermissions={user.role.permissions}
            />
            {user?.role?.permissions?.includes("manage system") && (
              <NavManagement pathname={pathname} management={data.management} />
            )}
            <NavSecondary items={data.navSecondary} className="mt-auto" />
          </>
        ) : (
          // Optional: State when user is null (not logged in) but not loading/error
          <div className="flex h-full items-center justify-center p-4 text-center text-gray-500">
            Please log in to see full navigation.
          </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} isLoading={isLoading} isError={isError} />
      </SidebarFooter>
    </Sidebar>
  );
}
