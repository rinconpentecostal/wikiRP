export const dynamic = "force-dynamic";

import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ArticleToggles } from "@/components/dashboard/ArticleToggles";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/timeAgo";

export const metadata: Metadata = { title: "Gestión de artículos" };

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

export default async function ArticulosPage() {
  try {
    await requireRole("EDITOR");
  } catch {
    redirect("/login");
  }

  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      featured: true,
      isStub: true,
      updatedAt: true,
      author: { select: { name: true, email: true } },
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Gestión de artículos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Marca artículos como destacados (⭐) o como esbozo (⚠).
        </p>
      </div>

      <div className="space-y-2">
        {articles.map((a) => (
          <div key={a.id} className="flex items-center gap-3 rounded-lg border p-3">
            <div className="min-w-0 flex-1">
              <div className="mb-0.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="text-xs">
                  {CATEGORY_LABELS[a.category] ?? a.category}
                </Badge>
                {a.featured && (
                  <Badge className="border-yellow-300 bg-yellow-100 text-xs text-yellow-700">
                    Destacado
                  </Badge>
                )}
                {a.isStub && (
                  <Badge variant="secondary" className="text-xs">
                    Esbozo
                  </Badge>
                )}
              </div>
              <Link
                href={`/wiki/${a.slug}`}
                className="line-clamp-1 text-sm font-medium hover:underline"
              >
                {a.title}
              </Link>
              <p className="text-xs text-muted-foreground">
                {a.author?.name ?? a.author?.email} · {timeAgo(a.updatedAt)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Link
                href={`/editor/${a.id}`}
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-7 px-2 text-xs")}
              >
                Editar
              </Link>
              <ArticleToggles
                articleId={a.id}
                featured={a.featured}
                isStub={a.isStub}
                published={true}
              />
            </div>
          </div>
        ))}
        {articles.length === 0 && (
          <p className="py-10 text-center text-muted-foreground">No hay artículos publicados.</p>
        )}
      </div>
    </div>
  );
}
