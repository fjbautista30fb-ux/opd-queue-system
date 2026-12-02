"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Info, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generatePassword } from "@/lib/helper/password-generator";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { addUser } from "@/lib/server/actions/user";

type MyUser = {
  id: string;
  name: string;
  role: string;
  email: string;
};
type Roles = {
  role: string;
  role_id: string;
};

export function AddUserModal({
  data,
  roles,
}: {
  data?: MyUser;
  roles: Roles[];
}) {
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [state, addUserAction, pending] = useActionState(addUser, undefined);

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      toast.success("Success!");
    }
    if (state?.serverError) {
      toast.error(state?.serverError);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={data ? "outline" : "default"} size="lg">
          {data ? (
            "Edit"
          ) : (
            <>
              <Plus /> Add User
            </>
          )}{" "}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{data ? "Edit" : "Add"} User</DialogTitle>
          <DialogDescription>
            Enter the details of the new user here. Click save when you&apos;re
            done.
          </DialogDescription>
        </DialogHeader>
        <form action={addUserAction} className="space-y-5">
          {data?.id && (
            <div className="">
              <Label htmlFor="name" className="text-right">
                ID
              </Label>
              <Input
                id="id"
                name="id"
                className="col-span-3"
                defaultValue={data?.id}
                readOnly
              />
            </div>
          )}
          <div className="">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              name="name"
              className="col-span-3"
              defaultValue={data?.name}
            />
            {state?.errors?.name && (
              <span className="flex gap-2">
                <Info className="text-destructive" size={15} />
                <p className="text-red-500 text-xs">{state.errors.name}</p>
              </span>
            )}
          </div>
          <div className="">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              name="email"
              className="col-span-3"
              defaultValue={data?.email}
              readOnly={data?.id ? true : false}
            />
            {state?.errors?.email && (
              <span className="flex gap-2">
                <Info className="text-destructive" size={15} />
                <p className="text-red-500 text-xs">{state.errors.email}</p>
              </span>
            )}
          </div>
          {!data?.id && (
            <div className="">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                className="col-span-3"
                defaultValue={generatePassword(8)}
              />
              <div className="mt-2 flex items-center space-x-3">
                <Switch
                  checked={showPassword}
                  onCheckedChange={setShowPassword}
                />
                <small>Show Password</small>
              </div>
            </div>
          )}
          <div className="">
            <Label htmlFor="triage">Role</Label>
            <Select name="role" defaultValue={data?.role}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select triage" />
              </SelectTrigger>
              <SelectContent>
                {Array.isArray(roles) &&
                  roles?.map((role, idx) => (
                    <SelectItem key={idx} value={role.role}>
                      {role.role}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {state?.errors?.role && (
              <span className="flex gap-2">
                <Info className="text-destructive" size={15} />
                <p className="text-red-500 text-xs">{state.errors.role}</p>
              </span>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {" "}
              {pending ? "Saving..." : data ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
