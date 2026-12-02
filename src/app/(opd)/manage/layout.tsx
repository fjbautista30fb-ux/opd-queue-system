"use client";
import PageLoading from "@/components/loading/page-loading";
import { useQueryActiveSession } from "@/hooks/use-active-user";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function GuardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useQueryActiveSession();
  const router = useRouter();

  const hasPermission = user?.role?.permissions?.includes("manage system");

  useEffect(() => {
    if (!isLoading) {
      if (!hasPermission) {
        router.replace("/unauthorized");
      }
    }
  }, [isLoading, hasPermission, router]);

  return isLoading ? <PageLoading /> : children;
}
