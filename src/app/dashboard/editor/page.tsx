export const dynamic = "force-dynamic";

import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ReviewActions } from "@/components/dashboard/ReviewActions";
import { timeAgo } from "@/lib/timeAgo";

export const metadata: Metadata = { title: "Cola de revisión" };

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

export default async function EditorQueuePage() {
  try {
    await requireRole("EDITOR");
  } catch {
    redirect("/login");
  }

  const articles = await prisma.article.findMany({
    where: { status: "IN_REVIEW" },
    orderBy: { updatedAt: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      excerpt: true,
      updatedAt: true,
      author: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cola de revisión</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {articles.length} artículo{articles.length !== 1 ? "s" : ""} pendiente
            {articles.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg border py-20 text-center">
          <p className="text-muted-foreground">No hay artículos pendientes de revisión.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{CATEGORY_LABELS[a.category] ?? a.category}</Badge>
                  <span className="text-xs text-muted-foreground">
                    por {a.author?.name ?? a.author?.email ?? "Desconocido"}
                  </span>
                  <span className="text-xs text-muted-foreground">· {timeAgo(a.updatedAt)}</span>
                </div>
                <Link
                  href={`/wiki/${a.slug}`}
                  className="line-clamp-1 font-semibold hover:underline"
                >
                  {a.title}
                </Link>
                {a.excerpt && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/wiki/${a.slug}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  target="_blank"
                >
                  Ver
                </Link>
                <ReviewActions articleId={a.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
