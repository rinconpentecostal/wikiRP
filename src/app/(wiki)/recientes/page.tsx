export const dynamic = "force-dynamic";

import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, History } from "lucide-react";
import { timeAgo } from "@/lib/timeAgo";

export const metadata: Metadata = {
  title: "Cambios recientes",
  description: "Últimas ediciones en la enciclopedia Rincón Pentecostal.",
};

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

export default async function RecientesPage() {
  const versions = await prisma.articleVersion.findMany({
    where: { article: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      id: true,
      createdAt: true,
      comment: true,
      editor: { select: { id: true, name: true, avatarUrl: true } },
      article: { select: { slug: true, title: true, category: true } },
    },
  });

  // Group by day
  const byDay: Record<string, typeof versions> = {};
  for (const v of versions) {
    const day = new Date(v.createdAt).toLocaleDateString("es-CO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    (byDay[day] ??= []).push(v);
  }

  return (
    <main className="container max-w-screen-md px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <History className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Cambios recientes</h1>
          <p className="mt-1 text-muted-foreground">
            Últimas {versions.length} ediciones en la wiki.
          </p>
        </div>
      </div>

      {Object.entries(byDay).map(([day, items]) => (
        <section key={day} className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {day}
          </h2>
          <div className="space-y-2">
            {items.map((v) => (
              <div key={v.id} className="flex items-start gap-3 rounded-lg border p-3">
                <Avatar className="mt-0.5 h-7 w-7 shrink-0">
                  <AvatarImage src={v.editor.avatarUrl ?? ""} />
                  <AvatarFallback className="text-xs">
                    {v.editor.name?.[0]?.toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-xs">
                      {CATEGORY_LABELS[v.article.category] ?? v.article.category}
                    </Badge>
                    <Link
                      href={`/wiki/${v.article.slug}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {v.article.title}
                    </Link>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <Link href={`/usuarios/${v.editor.id}`} className="hover:underline">
                      {v.editor.name ?? "Usuario"}
                    </Link>
                    {" · "}
                    {timeAgo(v.createdAt)}
                    {v.comment && <span className="italic"> · &ldquo;{v.comment}&rdquo;</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {versions.length === 0 && (
        <p className="py-20 text-center text-muted-foreground">No hay ediciones recientes.</p>
      )}
    </main>
  );
}
