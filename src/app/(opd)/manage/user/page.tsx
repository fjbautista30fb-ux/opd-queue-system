import ToggleUserButton from "@/components/button/button-user-status";
import { AddUserModal } from "@/components/modals/user-form";
import { getRoles, getUsers } from "@/lib/server/users";
import { Users } from "lucide-react";

// Import Shadcn Card components
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function Page() {
  const [usersResult, rolesResult] = await Promise.all([
    getUsers(),
    getRoles(),
  ]);

  return (
    <main className="w-full py-4 px-8">
      <div className="flex flex-col sm:flex-row justify-between py-2 sm:py-0 px-2 ">
        <h2 className="text-xl sm:text-3xl tracking-tight flex gap-2 items-center mb-5">
          <Users />
          User Management
        </h2>

        <AddUserModal roles={rolesResult} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.isArray(usersResult) &&
          usersResult.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <CardTitle className="flex justify-between">
                  {user.name}
                  <span className="ml-1 text-xs">
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </CardTitle>
                <CardDescription className="text-xs">
                  User ID: {user.user_id}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700">Email: {user.email}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Role:{" "}
                  <span className="font-medium">
                    {rolesResult.find((r) => r.role_id === user?.role)?.role}
                  </span>
                </p>
              </CardContent>
              <CardFooter className="flex gap-2 justify-end">
                <AddUserModal
                  roles={rolesResult}
                  data={{
                    id: user.id,
                    name: user.name,
                    role: rolesResult.find((r) => r.role_id === user.role)
                      ?.role,
                    email: String(user.email),
                  }}
                />
                <ToggleUserButton userId={user.id} isActive={user.is_active} />
              </CardFooter>
            </Card>
          ))}
      </div>
    </main>
  );
}
