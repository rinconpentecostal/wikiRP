export const dynamic = "force-dynamic";

import Link from "next/link";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/wiki/ArticleCard";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

interface Props {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `"${q}" — Búsqueda` : "Buscar artículos" };
}

const CATEGORIES = [
  { value: "", label: "Todos" },
  { value: "PASTOR", label: "Pastores" },
  { value: "SEDE", label: "Sedes" },
  { value: "DISTRITO", label: "Distritos" },
  { value: "MISION", label: "Misiones" },
  { value: "CANTANTE", label: "Músicos" },
  { value: "AGRUPACION", label: "Agrupaciones" },
  { value: "LIBRO", label: "Libros" },
  { value: "EVENTO", label: "Eventos" },
  { value: "DOCTRINA", label: "Doctrina" },
];

async function searchArticles(q: string, category: string, page: number) {
  const limit = 18;
  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (category) where.category = category;

  if (q.length >= 2) {
    const tsQuery = q
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w + ":*")
      .join(" & ");
    const [rows, countRows] = await Promise.all([
      prisma.$queryRaw<
        Array<{
          id: string;
          slug: string;
          title: string;
          excerpt: string | null;
          category: string;
          updatedAt: Date;
          coverImage: string | null;
        }>
      >`
        SELECT id, slug, title, excerpt, category, "updatedAt", cover_image AS "coverImage"
        FROM articles
        WHERE status = 'PUBLISHED'
          AND search_vector @@ to_tsquery('spanish', ${tsQuery})
          ${category ? prisma.$queryRaw`AND category = ${category}::"ArticleCategory"` : prisma.$queryRaw``}
        ORDER BY ts_rank(search_vector, to_tsquery('spanish', ${tsQuery})) DESC, "updatedAt" DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
      `,
      prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*)::bigint AS count FROM articles
        WHERE status = 'PUBLISHED'
          AND search_vector @@ to_tsquery('spanish', ${tsQuery})
          ${category ? prisma.$queryRaw`AND category = ${category}::"ArticleCategory"` : prisma.$queryRaw``}
      `,
    ]);
    return { articles: rows, total: Number(countRows[0]?.count ?? 0), limit };
  }

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where: where as never,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        updatedAt: true,
        coverImage: true,
      },
    }),
    prisma.article.count({ where: where as never }),
  ]);
  return { articles, total, limit };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", category = "", page: pageStr = "1" } = await searchParams;
  const page = Math.max(1, parseInt(pageStr));
  const { articles, total, limit } = await searchArticles(q, category, page);
  const pages = Math.ceil(total / limit);

  function buildUrl(p: number, cat?: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("page", String(p));
    if (cat !== undefined ? cat : category)
      params.set("category", cat !== undefined ? cat : category);
    return `/search?${params.toString()}`;
  }

  return (
    <main className="container max-w-screen-xl px-4 py-8">
      {/* Search form */}
      <form className="mb-6 flex max-w-2xl gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q} placeholder="Buscar..." className="pl-9" />
        </div>
        <button type="submit" className={cn(buttonVariants())}>
          Buscar
        </button>
      </form>

      {/* Category filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={buildUrl(1, c.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors hover:bg-muted",
              category === c.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background"
            )}
          >
            {c.label}
          </Link>
        ))}
      </div>

      {/* Results header */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total > 0
            ? `${total} resultado${total !== 1 ? "s" : ""}${q ? ` para "${q}"` : ""}`
            : q
              ? `Sin resultados para "${q}"`
              : "Todos los artículos"}
        </p>
      </div>

      {/* Results grid */}
      {articles.length > 0 ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">
            {q ? "Intenta con otras palabras clave." : "No hay artículos publicados aún."}
          </p>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link
              href={buildUrl(page - 1)}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Anterior
            </Link>
          )}
          <span className="flex items-center px-3 text-sm text-muted-foreground">
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link
              href={buildUrl(page + 1)}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Siguiente
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
