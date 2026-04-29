"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function UserBlockButton({ userId, blocked }: { userId: string; blocked: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    await fetch(`/api/users/${userId}/block`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocked: !blocked }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className={
        blocked
          ? "border-green-600 text-green-600 hover:bg-green-50"
          : "border-red-600 text-red-600 hover:bg-red-50"
      }
      onClick={toggle}
      disabled={loading}
    >
      {blocked ? "Desbloquear" : "Bloquear"}
    </Button>
  );
}
