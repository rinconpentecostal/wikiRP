export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSearch } from "@/components/layout/HeroSearch";
import { ArticleCard } from "@/components/wiki/ArticleCard";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Users,
  MapPin,
  Music,
  BookMarked,
  CalendarDays,
  Church,
  ChevronRight,
} from "lucide-react";

const CATEGORY_GRID = [
  { href: "/categoria/pastor", label: "Pastores", icon: Users, desc: "Líderes y ministros" },
  { href: "/categoria/sede", label: "Sedes", icon: Church, desc: "Iglesias locales" },
  { href: "/categoria/distrito", label: "Distritos", icon: MapPin, desc: "Regiones de Colombia" },
  { href: "/categoria/mision", label: "Misiones", icon: BookOpen, desc: "Obras internacionales" },
  { href: "/categoria/cantante", label: "Músicos", icon: Music, desc: "Cantantes y artistas" },
  { href: "/categoria/libro", label: "Literatura", icon: BookMarked, desc: "Libros y documentos" },
  { href: "/categoria/evento", label: "Eventos", icon: CalendarDays, desc: "Congresos y campañas" },
  {
    href: "/estructura",
    label: "Estructura IPUC",
    icon: BookOpen,
    desc: "Jerarquía de la iglesia",
  },
] as const;

async function getStats() {
  const [articulos, categorias] = await Promise.all([
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.groupBy({ by: ["category"], where: { status: "PUBLISHED" }, _count: true }),
  ]);
  return { articulos, categorias: categorias.length };
}

async function getRecentArticles() {
  return prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    take: 6,
    select: {
      slug: true,
      title: true,
      excerpt: true,
      category: true,
      updatedAt: true,
      coverImage: true,
      author: { select: { name: true } },
    },
  });
}

async function getFeaturedArticles() {
  return prisma.article.findMany({
    where: { status: "PUBLISHED", featured: true },
    orderBy: { updatedAt: "desc" },
    take: 3,
    select: {
      slug: true,
      title: true,
      excerpt: true,
      category: true,
      updatedAt: true,
      coverImage: true,
      author: { select: { name: true } },
    },
  });
}

export default async function HomePage() {
  const [stats, recent, featured] = await Promise.all([
    getStats(),
    getRecentArticles(),
    getFeaturedArticles(),
  ]);

  const highlighted = featured.length > 0 ? featured : recent.slice(0, 3);
  const rest = featured.length > 0 ? recent : recent.slice(3);

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="border-b bg-muted/30">
        <div className="container max-w-screen-xl px-4 py-16 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            La enciclopedia de la IPUC hecha por su comunidad
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">Rincón Pentecostal</h1>
          <p className="mx-auto mb-8 max-w-xl text-lg text-muted-foreground">
            Descubre la historia, líderes, música y misiones de la{" "}
            <strong>Iglesia Pentecostal Unida de Colombia</strong>.
          </p>
          <HeroSearch />

          {/* Stats */}
          <div className="mt-10 flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
            <span>
              <strong className="text-xl text-foreground">{stats.articulos}</strong> artículos
              publicados
            </span>
            <span>
              <strong className="text-xl text-foreground">{stats.categorias}</strong> categorías
            </span>
          </div>
        </div>
      </section>

      <div className="container max-w-screen-xl space-y-14 px-4 py-12">
        {/* Categorías */}
        <section>
          <h2 className="mb-4 text-xl font-bold">Explorar por categoría</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORY_GRID.map(({ href, label, icon: Icon, desc }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col gap-1.5 rounded-lg border p-4 transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">{label}</span>
                <span className="text-xs text-muted-foreground">{desc}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Artículos destacados */}
        {highlighted.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Artículos destacados</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {highlighted.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}

        <Separator />

        {/* Artículos recientes */}
        {rest.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Artículos recientes</h2>
              <Link href="/search" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                Ver todos <ChevronRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}

        {stats.articulos === 0 && (
          <div className="py-20 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
            <h2 className="mb-2 text-lg font-semibold">Aún no hay artículos publicados</h2>
            <p className="mb-6 text-muted-foreground">
              Sé el primero en contribuir a esta enciclopedia.
            </p>
            <Link href="/editor/nuevo" className={cn(buttonVariants())}>
              Escribir el primer artículo
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
