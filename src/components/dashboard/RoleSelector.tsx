"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = ["USER", "EDITOR", "MODERATOR", "ADMIN"] as const;

export function RoleSelector({ userId, currentRole }: { userId: string; currentRole: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setLoading(true);
    await fetch(`/api/users/${userId}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: e.target.value }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <select
      defaultValue={currentRole}
      onChange={onChange}
      disabled={loading}
      className="rounded border bg-background px-2 py-1 text-sm disabled:opacity-50"
    >
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {r}
        </option>
      ))}
    </select>
  );
}
