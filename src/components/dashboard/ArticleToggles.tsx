"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Star, AlertTriangle } from "lucide-react";

interface Props {
  articleId: string;
  featured: boolean;
  isStub: boolean;
  published: boolean;
}

export function ArticleToggles({ articleId, featured, isStub, published }: Props) {
  const router = useRouter();
  const [featuredState, setFeaturedState] = useState(featured);
  const [stubState, setStubState] = useState(isStub);
  const [loading, setLoading] = useState(false);

  async function toggle(field: "featured" | "stub", value: boolean) {
    setLoading(true);
    const res = await fetch(`/api/articles/${articleId}/${field}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(field === "featured" ? { featured: value } : { isStub: value }),
    });
    if (res.ok) {
      if (field === "featured") setFeaturedState(value);
      else setStubState(value);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="flex items-center gap-1.5">
      {published && (
        <Button
          size="sm"
          variant="ghost"
          className={featuredState ? "text-yellow-500" : "text-muted-foreground"}
          onClick={() => toggle("featured", !featuredState)}
          disabled={loading}
          title={featuredState ? "Quitar de destacados" : "Marcar como destacado"}
        >
          <Star className={`h-4 w-4 ${featuredState ? "fill-yellow-400" : ""}`} />
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        className={stubState ? "text-yellow-600" : "text-muted-foreground"}
        onClick={() => toggle("stub", !stubState)}
        disabled={loading}
        title={stubState ? "Quitar marca de esbozo" : "Marcar como esbozo"}
      >
        <AlertTriangle className={`h-4 w-4 ${stubState ? "fill-yellow-100" : ""}`} />
      </Button>
    </div>
  );
}
