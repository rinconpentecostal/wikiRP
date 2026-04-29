export const dynamic = "force-dynamic";

import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ReportActions } from "@/components/dashboard/ReportActions";
import { UserBlockButton } from "@/components/dashboard/UserBlockButton";
import { timeAgo } from "@/lib/timeAgo";

export const metadata: Metadata = { title: "Panel moderador" };

export default async function ModeradorPage() {
  try {
    await requireRole("MODERATOR");
  } catch {
    redirect("/login");
  }

  const [reports, users] = await Promise.all([
    prisma.report.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 30,
      include: {
        reportedBy: { select: { id: true, name: true, email: true } },
        article: { select: { id: true, slug: true, title: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: { in: ["USER", "EDITOR"] } },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        blocked: true,
        approvedEdits: true,
        createdAt: true,
      },
    }),
  ]);

  return (
    <div className="space-y-10">
      {/* Reports section */}
      <section>
        <h1 className="mb-1 text-2xl font-bold">Reportes pendientes</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {reports.length} reporte{reports.length !== 1 ? "s" : ""} sin resolver
        </p>

        {reports.length === 0 ? (
          <div className="rounded-lg border py-12 text-center">
            <p className="text-muted-foreground">No hay reportes pendientes.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      por {r.reportedBy?.name ?? r.reportedBy?.email ?? "Desconocido"}
                    </span>
                    <span className="text-xs text-muted-foreground">· {timeAgo(r.createdAt)}</span>
                  </div>
                  <Link
                    href={`/wiki/${r.article.slug}`}
                    className="line-clamp-1 font-medium hover:underline"
                  >
                    {r.article.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.reason}</p>
                </div>
                <ReportActions reportId={r.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Users section */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Gestión de usuarios</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2 pr-4 text-left">Usuario</th>
                <th className="py-2 pr-4 text-left">Rol</th>
                <th className="py-2 pr-4 text-left">Edits aprobadas</th>
                <th className="py-2 pr-4 text-left">Estado</th>
                <th className="py-2 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="py-2 pr-4">
                    <p className="font-medium">{u.name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="py-2 pr-4">
                    <Badge variant="outline">{u.role}</Badge>
                  </td>
                  <td className="py-2 pr-4 text-center">{u.approvedEdits}</td>
                  <td className="py-2 pr-4">
                    {u.blocked ? (
                      <Badge variant="destructive">Bloqueado</Badge>
                    ) : (
                      <Badge variant="secondary">Activo</Badge>
                    )}
                  </td>
                  <td className="py-2">
                    <UserBlockButton userId={u.id} blocked={u.blocked} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
