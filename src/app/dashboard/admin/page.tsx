export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RoleSelector } from "@/components/dashboard/RoleSelector";
import { UserBlockButton } from "@/components/dashboard/UserBlockButton";
import { CreateUserDialog } from "@/components/dashboard/CreateUserDialog";
import { timeAgo } from "@/lib/timeAgo";

export const metadata: Metadata = { title: "Panel admin — Usuarios" };

export default async function AdminPage() {
  let currentUser;
  try {
    currentUser = await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const [users, auditLogs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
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
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Gestión de usuarios</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {users.length} usuarios registrados
            </p>
          </div>
          <CreateUserDialog />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2 pr-4 text-left">Usuario</th>
                <th className="py-2 pr-4 text-left">Rol</th>
                <th className="py-2 pr-4 text-left">Edits</th>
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
                    {u.id === currentUser.id ? (
                      <Badge variant="outline">{u.role}</Badge>
                    ) : (
                      <RoleSelector userId={u.id} currentRole={u.role} />
                    )}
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
                    {u.id !== currentUser.id && (
                      <UserBlockButton userId={u.id} blocked={u.blocked} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="mb-4 text-xl font-bold">Registro de auditoría</h2>
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between gap-4 border-b py-2 text-sm last:border-0"
            >
              <div>
                <span className="font-medium">
                  {log.user?.name ?? log.user?.email ?? "Sistema"}
                </span>
                {" — "}
                <code className="rounded bg-muted px-1 text-xs">{log.action}</code>
                {log.targetId && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {log.target} {log.targetId.slice(0, 8)}…
                  </span>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {timeAgo(log.createdAt)}
              </span>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <p className="text-sm text-muted-foreground">No hay registros de auditoría.</p>
          )}
        </div>
      </section>
    </div>
  );
}
