export async function getAllUsers() {
  const res = await fetch("/api/admin/user", { method: "GET" });
  return res.json();
}

type userData = {
  email: string;
  password: string;
  email_confirm?: boolean;
  metadata: UserMetadata;
};

type UserMetadata = {
  name: string;
  role: number;
  is_active: boolean;
};

export async function createUser(data: userData) {
  const res = await fetch("/api/admin/user", {
    method: "POST",
    body: JSON.stringify({ ...data, email_confirm: true }),
  });
  return res.json();
}

export async function updateUser(id: string, updates: userData) {
  const res = await fetch("/api/admin/user", {
    method: "PUT",
    body: JSON.stringify({ id, updates }),
  });
  return res.json();
}

export async function deleteUser(id: string) {
  const res = await fetch("/api/admin/user", {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
  return res.json();
}
