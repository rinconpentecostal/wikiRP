export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Eye, MessageSquare } from "lucide-react";

export const metadata: Metadata = { title: "Estadísticas del sitio" };

const CATEGORY_LABELS: Record<string, string> = {
  PASTOR: "Pastores",
  SEDE: "Sedes",
  DISTRITO: "Distritos",
  MISION: "Misiones",
  CANTANTE: "Cantantes",
  AGRUPACION: "Agrupaciones",
  ALBUM: "Álbumes",
  LIBRO: "Libros",
  EVENTO: "Eventos",
  DOCTRINA: "Doctrina",
  ANCIANO: "Ancianos",
  MISIONERO: "Misioneros",
  DIRECTIVA: "Directivas",
  CONSISTORIO: "Consistorios",
  PERSONA: "Personas",
};

export default async function StatsPage() {
  try {
    await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const [
    totalArticles,
    published,
    inReview,
    draft,
    totalUsers,
    pendingReports,
    byCategory,
    byRole,
    topViewed,
    totalComments,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { status: "IN_REVIEW" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.user.count(),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.article.groupBy({
      by: ["category"],
      where: { status: "PUBLISHED" },
      _count: true,
      orderBy: { _count: { category: "desc" } },
    }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.article.findMany({
      where: { status: "PUBLISHED", views: { gt: 0 } },
      orderBy: { views: "desc" },
      take: 10,
      select: { slug: true, title: true, views: true, category: true },
    }),
    prisma.comment.count(),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Estadísticas del sitio</h1>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Artículos</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total", value: totalArticles },
            { label: "Publicados", value: published },
            { label: "En revisión", value: inReview },
            { label: "Borradores", value: draft },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border p-4 text-center">
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Usuarios</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border p-4 text-center">
            <p className="text-3xl font-bold">{totalUsers}</p>
            <p className="mt-1 text-sm text-muted-foreground">Total usuarios</p>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <p className="text-3xl font-bold text-orange-500">{pendingReports}</p>
            <p className="mt-1 text-sm text-muted-foreground">Reportes pendientes</p>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-lg border p-4">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            <div className="text-center">
              <p className="text-3xl font-bold">{totalComments}</p>
              <p className="mt-1 text-sm text-muted-foreground">Comentarios</p>
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-1">
          {byRole.map((r) => (
            <div
              key={r.role}
              className="flex items-center justify-between border-b py-1 text-sm last:border-0"
            >
              <span>{r.role}</span>
              <span className="font-medium">{r._count}</span>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Artículos por categoría</h2>
        <div className="space-y-1">
          {byCategory.map((c) => (
            <div
              key={c.category}
              className="flex items-center justify-between border-b py-1 text-sm last:border-0"
            >
              <span>{CATEGORY_LABELS[c.category] ?? c.category}</span>
              <span className="font-medium">{c._count}</span>
            </div>
          ))}
        </div>
      </section>

      {topViewed.length > 0 && (
        <>
          <Separator />
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Eye className="h-5 w-5" /> Artículos más vistos
            </h2>
            <div className="space-y-1">
              {topViewed.map((a, i) => (
                <div
                  key={a.slug}
                  className="flex items-center justify-between border-b py-1.5 text-sm last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-right text-muted-foreground">{i + 1}.</span>
                    <Link href={`/wiki/${a.slug}`} className="hover:underline">
                      {a.title}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      ({CATEGORY_LABELS[a.category] ?? a.category})
                    </span>
                  </div>
                  <span className="flex items-center gap-1 font-medium tabular-nums">
                    <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                    {a.views.toLocaleString("es-CO")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
