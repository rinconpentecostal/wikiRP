"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

export function ReportActions({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function resolve(action: "RESOLVED" | "DISMISSED") {
    setLoading(true);
    await fetch(`/api/reports/${reportId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button
        size="sm"
        variant="outline"
        className="border-green-600 text-green-600 hover:bg-green-50"
        onClick={() => resolve("RESOLVED")}
        disabled={loading}
      >
        <Check className="mr-1 h-4 w-4" /> Resolver
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="text-muted-foreground"
        onClick={() => resolve("DISMISSED")}
        disabled={loading}
      >
        <X className="mr-1 h-4 w-4" /> Descartar
      </Button>
    </div>
  );
}
