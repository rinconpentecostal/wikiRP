"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search, X, Plus, Loader2 } from "lucide-react";

interface RelatedArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
}

interface SearchResult {
  id: string;
  slug: string;
  title: string;
  category: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  PASTOR: "Pastor",
  SEDE: "Sede",
  DISTRITO: "Distrito",
  MISION: "Misión",
  CANTANTE: "Cantante",
  AGRUPACION: "Agrupación",
  ALBUM: "Álbum",
  LIBRO: "Libro",
  EVENTO: "Evento",
  DOCTRINA: "Doctrina",
  ANCIANO: "Anciano",
  MISIONERO: "Misionero",
  DIRECTIVA: "Directiva",
  CONSISTORIO: "Consistorio",
  PERSONA: "Persona",
};

interface Props {
  articleId: string;
  initialRelations: RelatedArticle[];
}

export function RelationsEditor({ articleId, initialRelations }: Props) {
  const [relations, setRelations] = useState<RelatedArticle[]>(initialRelations);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleQueryChange(v: string) {
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (v.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(v)}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          const filtered = (data.articles ?? []).filter(
            (a: SearchResult) => a.id !== articleId && !relations.some((r) => r.id === a.id)
          );
          setResults(filtered);
          setOpen(filtered.length > 0);
        }
      } finally {
        setSearching(false);
      }
    }, 300);
  }

  async function addRelation(target: SearchResult) {
    const res = await fetch(`/api/articles/${articleId}/relations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ relatedId: target.id }),
    });
    if (res.ok) {
      setRelations((prev) => [
        ...prev,
        { id: target.id, slug: target.slug, title: target.title, category: target.category },
      ]);
      setQuery("");
      setResults([]);
      setOpen(false);
    }
  }

  async function removeRelation(relatedId: string) {
    const res = await fetch(`/api/articles/${articleId}/relations`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ relatedId }),
    });
    if (res.ok) {
      setRelations((prev) => prev.filter((r) => r.id !== relatedId));
    }
  }

  return (
    <div className="space-y-3">
      <Label>Artículos relacionados — &ldquo;Ver también&rdquo;</Label>

      {relations.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {relations.map((r) => (
            <span
              key={r.id}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-3 py-1 text-sm"
            >
              <Link href={`/wiki/${r.slug}`} className="hover:underline">
                {r.title}
              </Link>
              <span className="text-xs text-muted-foreground">
                ({CATEGORY_LABELS[r.category] ?? r.category})
              </span>
              <button
                type="button"
                onClick={() => removeRelation(r.id)}
                className="ml-0.5 rounded-full text-muted-foreground hover:text-destructive"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div ref={wrapperRef} className="relative">
        <div className="relative">
          {searching ? (
            <Loader2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : (
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder="Buscar artículo para vincular..."
            className="pl-9"
          />
        </div>

        {open && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border bg-popover shadow-md">
            {results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => addRelation(r)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="truncate">{r.title}</span>
                <div className="ml-2 flex shrink-0 items-center gap-1.5">
                  <Badge variant="outline" className="text-xs">
                    {CATEGORY_LABELS[r.category] ?? r.category}
                  </Badge>
                  <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Los artículos vinculados aparecen en la sección &ldquo;Ver también&rdquo; del artículo.
      </p>
    </div>
  );
}
