export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import { Separator } from "@/components/ui/separator";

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
    </div>
  );
}
