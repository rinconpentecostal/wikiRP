import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";
import { TipTapRenderer } from "@/components/wiki/TipTapRenderer";
import { ArticleStatusBadge } from "@/components/wiki/ArticleStatusBadge";
import { ReportButton } from "@/components/wiki/ReportButton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock, Pencil, History } from "lucide-react";
import type { ArticleStatus } from "@/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, category: true },
  });

  if (!article) return { title: "Artículo no encontrado" };

  return {
    title: article.title,
    description:
      article.excerpt ?? `Artículo sobre ${article.title} en la enciclopedia Rincón Pentecostal.`,
    openGraph: {
      title: article.title,
      description: article.excerpt ?? "",
      type: "article",
    },
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  PASTOR: "Pastor / Líder",
  SEDE: "Sede Local",
  DISTRITO: "Distrito",
  MISION: "Obra Internacional",
  CANTANTE: "Cantante",
  AGRUPACION: "Agrupación Musical",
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

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const [article, user] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        versions: { orderBy: { createdAt: "desc" }, take: 1 },
        _count: { select: { versions: true } },
        relations: {
          include: { to: { select: { slug: true, title: true, category: true } } },
        },
        relatedBy: {
          include: { from: { select: { slug: true, title: true, category: true } } },
        },
      },
    }),
    getAuthUser(),
  ]);

  if (!article) notFound();

  // Solo mostrar artículos no publicados si el usuario tiene permisos
  if (article.status !== "PUBLISHED") {
    const canView =
      user &&
      (article.authorId === user.id || ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role));
    if (!canView) notFound();
  }

  const latestVersion = article.versions[0];
  const canEdit =
    user && (article.authorId === user.id || ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role));

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{CATEGORY_LABELS[article.category] ?? article.category}</Badge>
          {article.status !== "PUBLISHED" && (
            <ArticleStatusBadge status={article.status as ArticleStatus} />
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight">{article.title}</h1>

        {article.excerpt && <p className="text-lg text-muted-foreground">{article.excerpt}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={article.author.avatarUrl ?? ""} />
              <AvatarFallback>{article.author.name?.[0] ?? "U"}</AvatarFallback>
            </Avatar>
            <span>{article.author.name ?? "Autor desconocido"}</span>
            <span>·</span>
            <Clock className="h-3.5 w-3.5" />
            <span>
              {new Date(article.updatedAt).toLocaleDateString("es-CO", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span>·</span>
            <Link
              href={`/wiki/${slug}/history`}
              className="flex items-center gap-1 hover:underline"
            >
              <History className="h-3.5 w-3.5" />
              {article._count.versions} {article._count.versions === 1 ? "versión" : "versiones"}
            </Link>
          </div>

          <div className="flex gap-2">
            {canEdit && (
              <Link
                href={`/editor/${article.id}`}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Editar
              </Link>
            )}
            {user && <ReportButton articleId={article.id} />}
          </div>
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Contenido */}
      {latestVersion?.content ? (
        <TipTapRenderer content={latestVersion.content as object} />
      ) : (
        <p className="italic text-muted-foreground">Este artículo aún no tiene contenido.</p>
      )}

      {/* Fuentes */}
      {article.fuentes && (
        <>
          <Separator className="my-8" />
          <section>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Fuentes y referencias
            </h2>
            <p className="whitespace-pre-line text-sm text-muted-foreground">{article.fuentes}</p>
          </section>
        </>
      )}

      {/* Ver también */}
      {(() => {
        const related = [
          ...article.relations.map((r) => r.to),
          ...article.relatedBy.map((r) => r.from),
        ];
        if (related.length === 0) return null;
        return (
          <>
            <Separator className="my-8" />
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Ver también
              </h2>
              <ul className="flex flex-col gap-1">
                {related.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/wiki/${a.slug}`}
                      className="text-sm text-primary underline-offset-4 hover:underline"
                    >
                      {a.title}
                      <span className="ml-1.5 text-xs text-muted-foreground">
                        ({CATEGORY_LABELS[a.category] ?? a.category})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        );
      })()}
    </main>
  );
}
