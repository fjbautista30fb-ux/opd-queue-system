"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import Link from "next/link";
import { useEffect, useState } from "react";

export function NavManagement({
  pathname,
  management,
}: {
  pathname: string;
  management: {
    name: string;
    url: string;
    icon: LucideIcon;
    isActive?: boolean;
    sub?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Management</SidebarGroupLabel>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {management.map((item) => {
            const isSubActive = item.sub?.some(
              (subItem) =>
                pathname === subItem.url || pathname.startsWith(subItem.url)
            );

            if (item.sub && item.sub.length > 0) {
              return (
                <Collapsible
                  key={item.name}
                  asChild
                  defaultOpen={isSubActive}
                  className="group/collapsible"
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        tooltip={item.name}
                        className={`${
                          hydrated && pathname === item.url
                            ? "text-primary bg-primary/10"
                            : "text-black"
                        }`}
                      >
                        {item.icon && <item.icon />}
                        <span>{item.name}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.sub.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              className={`${
                                hydrated && pathname === subItem.url
                                  ? "text-primary bg-primary/10"
                                  : "text-black"
                              }`}
                            >
                              <Link href={subItem.url}>
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              );
            } else {
              return (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.name}
                    className={`${
                      hydrated &&
                      (pathname === item.url ||
                        (item.url.startsWith("/manage/clinic") &&
                          pathname.startsWith("/manage/clinic")))
                        ? "text-primary bg-primary/10"
                        : "text-black"
                    }`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            }
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
