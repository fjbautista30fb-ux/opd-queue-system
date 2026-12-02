"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { useEffect, useState } from "react";

export function NavMain({
  pathname,
  items,
  userPermissions = [],
}: {
  pathname: string;
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
      allowed_permissions?: string[];
    }[];
  }[];
  userPermissions?: string[];
}) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          // Filter subItems by permission
          const visibleSubItems =
            item.items?.filter((subItem) => {
              if (
                !subItem.allowed_permissions ||
                subItem.allowed_permissions.length === 0
              )
                return true;
              return subItem.allowed_permissions.some((perm) =>
                userPermissions.includes(perm)
              );
            }) ?? [];

          const isSubActive =
            visibleSubItems?.some(
              (subItem) =>
                pathname === subItem.url ||
                pathname.startsWith(subItem.url + "/")
            ) ?? false;

          // Hide parent item entirely if no visible subitems
          if (item.items && visibleSubItems.length === 0) {
            return null;
          }

          if (visibleSubItems.length > 0) {
            return (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={isSubActive}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {visibleSubItems.map((subItem) => {
                        const isActive =
                          pathname === subItem.url ||
                          pathname.startsWith(subItem.url + "/");

                        return (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              className={`${
                                hydrated && isActive
                                  ? "text-primary bg-primary/10"
                                  : "text-black"
                              }`}
                            >
                              <Link href={subItem.url}>
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        );
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            );
          }

          // Top-level item with no subitems (e.g. Dashboard)
          const isTopLevelActive =
            hydrated &&
            (pathname === item.url || pathname.startsWith(item.url + "/"));

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                className={`${
                  isTopLevelActive ? "text-primary bg-primary/10" : "text-black"
                }`}
              >
                <Link href={item.url}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
