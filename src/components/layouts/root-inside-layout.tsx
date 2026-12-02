"use client";

import React, { useState } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AppSidebar } from "../app-sidebar";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";
import { ConfirmDialog } from "../alerts/alert-confirmation";
import { TriageOptionProvider } from "@/provider/triage-option-provider";
import { useSignOutUser } from "@/hooks/auth/sign-out";

import { Tent, Play } from "lucide-react";

import { useTriageStore } from "@/lib/store/others/useStoreTriage";
import QueueGuardStep2 from "../pages/queue/guard/gq-step2";
import { GuardDropDown } from "../dropdown/guard-dropdown";
import { useQueryActiveSession } from "@/hooks/use-active-user";

type InsideRootLayoutProps = {
  permissions: string[];
  children: React.ReactNode;
};

export default function InsideRootLayout({
  permissions,
  children,
}: InsideRootLayoutProps) {

  // Triage state
  const triage = useTriageStore((s) => s.data);
  const clearTriageData = useTriageStore((s) => s.clearPersistedData);

  const [confirmChangeLoc, setConfirmChangeLoc] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const signOutUser = useSignOutUser();
  const { user } = useQueryActiveSession();

  const isGuard =
    permissions.length === 1 && permissions.includes("entrance queue");
  
  const resetLocation = () => {
    // Clear triage store data completely
    clearTriageData();
    setConfirmChangeLoc(false);
  };

  // --- Render for Guard View ---
  if (isGuard) {
    return (
      <TriageOptionProvider>
        <div className="flex min-h-svh relative">
          <GuardDropDown openConfirm={() => setConfirmLogout(true)} />
          <div className="hidden lg:flex flex-1 bg-secondary-foreground items-center justify-center">
            <Play className="ms-2 w-10 h-10 text-white" />
          </div>
          <div className="flex-1 p-10">
            <header className="text-center space-y-1">
              <div className="text-muted-foreground font-semibold ">
                <p>Outpatient Department {`(OPD)`}</p>
              </div>
              <h3 className="text-xl md:text-3xl  font-bold my-10">
                OPD Patient Flow Information System
              </h3>
            </header>
            <div className="mt-10">
              <QueueGuardStep2 />
            </div>
          </div>
        </div>
      </TriageOptionProvider>
    );
  }

  // --- Render for Regular Users ---
  return (
    <SidebarProvider>
      <TriageOptionProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar />
          <SidebarInset className="flex-1">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
              <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <div className="flex items-center gap-2">
                  <Tent className="h-4 w-4" />
                  <span className="font-semibold">OPD QMS</span>
                  {triage?.triage_id && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {triage.triage_name}
                      </Badge>
                      {/* Show clinic and service for doctors */}
                      {user?.role?.role === "DOCTOR" && triage.clinic_name && triage.service_name && (
                        <>
                          <Badge variant="outline" className="text-xs">
                            {triage.clinic_name}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {triage.service_name}
                          </Badge>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="ml-auto px-4">
                <button
                  onClick={() => setConfirmChangeLoc(true)}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Change Location
                </button>
              </div>
            </header>
            <div className="flex-1 w-full p-4 min-w-0">
              {children}
            </div>
          </SidebarInset>
        </div>

        {/* Confirmation Dialogs */}
        <ConfirmDialog
          confirmOpen={confirmChangeLoc}
          setConfirmOpen={setConfirmChangeLoc}
          title="Change Location"
          description="Are you sure you want to change your current location? This will reset your current triage assignment."
          confirmButton="Change Location"
          confirmFunc={resetLocation}
        />

        <ConfirmDialog
          confirmOpen={confirmLogout}
          setConfirmOpen={setConfirmLogout}
          title="Logout"
          description="Are you sure you want to logout from the system?"
          confirmButton="Logout"
          confirmFunc={async () => {
            await signOutUser();
          }}
        />
      </TriageOptionProvider>
    </SidebarProvider>
  );
}
