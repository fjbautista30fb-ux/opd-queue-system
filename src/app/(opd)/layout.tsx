"use server";
import InsideRootLayout from "@/components/layouts/root-inside-layout";
import { getUserInfo } from "@/hooks/auth/get-true-user";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userInfo = await getUserInfo();
  const permissions = userInfo.role.permissions;

  return (
    <InsideRootLayout
      permissions={permissions}
    >
      {children}
    </InsideRootLayout>
  );
}
