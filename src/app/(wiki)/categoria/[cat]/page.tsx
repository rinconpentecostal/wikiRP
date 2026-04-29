export const dynamic = "force-dynamic";

import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/wiki/ArticleCard";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PenLine } from "lucide-react";

const CATEGORY_CONFIG: Record<string, { label: string; plural: string; desc: string }> = {
  pastor: { label: "Pastor", plural: "Pastores", desc: "Líderes y ministros de la IPUC" },
  sede: { label: "Sede", plural: "Sedes locales", desc: "Iglesias locales en Colombia y el mundo" },
  distrito: { label: "Distrito", plural: "Distritos", desc: "Regiones administrativas de la IPUC" },
  mision: { label: "Misión", plural: "Misiones", desc: "Obras internacionales de la iglesia" },
  cantante: { label: "Cantante", plural: "Músicos", desc: "Artistas y solistas pentecostales" },
  agrupacion: {
    label: "Agrupación",
    plural: "Agrupaciones",
    desc: "Bandas, coros y grupos vocales",
  },
  album: { label: "Álbum", plural: "Álbumes", desc: "Discografía de la música pentecostal" },
  libro: { label: "Libro", plural: "Literatura", desc: "Libros, revistas y publicaciones" },
  evento: { label: "Evento", plural: "Eventos", desc: "Congresos, campañas y convenciones" },
  doctrina: { label: "Doctrina", plural: "Doctrina", desc: "Fundamentos doctrinales de la IPUC" },
  anciano: { label: "Anciano", plural: "Ancianos", desc: "Ancianos de la congregación" },
  misionero: { label: "Misionero", plural: "Misioneros", desc: "Misioneros enviados por la IPUC" },
  directiva: { label: "Directiva", plural: "Directivas", desc: "Juntas directivas de la iglesia" },
  consistorio: { label: "Consistorio", plural: "Consistorios", desc: "Consistorios de ancianos" },
  persona: { label: "Persona", plural: "Personas", desc: "Personalidades de la IPUC" },
};

interface Props {
  params: Promise<{ cat: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat } = await params;
  const config = CATEGORY_CONFIG[cat.toLowerCase()];
  if (!config) return { title: "Categoría no encontrada" };
  return {
    title: config.plural,
    description: config.desc,
  };
}

export default async function CategoriaPage({ params, searchParams }: Props) {
  const { cat } = await params;
  const { page: pageStr = "1" } = await searchParams;

  const config = CATEGORY_CONFIG[cat.toLowerCase()];
  if (!config) notFound();

  const category = cat.toUpperCase();
  const page = Math.max(1, parseInt(pageStr));
  const limit = 18;

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where: { status: "PUBLISHED", category: category as never },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        updatedAt: true,
        coverImage: true,
        author: { select: { name: true } },
      },
    }),
    prisma.article.count({ where: { status: "PUBLISHED", category: category as never } }),
  ]);

  const pages = Math.ceil(total / limit);

  return (
    <main className="container max-w-screen-xl px-4 py-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{config.plural}</h1>
          <p className="mt-1 text-muted-foreground">{config.desc}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} {total === 1 ? "artículo" : "artículos"}
          </p>
        </div>
        <Link href="/editor/nuevo" className={cn(buttonVariants({ size: "sm" }), "shrink-0")}>
          <PenLine className="mr-1.5 h-3.5 w-3.5" />
          Contribuir
        </Link>
      </div>

      {articles.length > 0 ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a: (typeof articles)[number]) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="mb-4 text-muted-foreground">Aún no hay artículos en esta categoría.</p>
          <Link href="/editor/nuevo" className={cn(buttonVariants())}>
            Ser el primero en contribuir
          </Link>
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/categoria/${cat}?page=${page - 1}`}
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
              href={`/categoria/${cat}?page=${page + 1}`}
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
