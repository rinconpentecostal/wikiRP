import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { RevertButton } from "@/components/wiki/RevertButton";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Historial de versiones: ${slug}` };
}

export default async function ArticleHistoryPage({ params }: Props) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      versions: {
        orderBy: { createdAt: "desc" },
        include: {
          editor: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  if (!article) notFound();

  const user = await getAuthUser();
  const canRevert = user && ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role);

  return (
    <main className="container mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href={`/wiki/${slug}`}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Volver al artículo
        </Link>
      </div>

      <h1 className="mb-1 text-2xl font-bold">{article.title}</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {article.versions.length} {article.versions.length === 1 ? "versión" : "versiones"}{" "}
        registradas
      </p>

      <div className="space-y-0">
        {article.versions.map((version, index) => (
          <div key={version.id}>
            <div className="flex items-start justify-between gap-4 py-4">
              <div className="flex items-start gap-3">
                <Avatar className="mt-0.5 h-8 w-8">
                  <AvatarImage src={version.editor.avatarUrl ?? ""} />
                  <AvatarFallback>{version.editor.name?.[0] ?? "U"}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {version.editor.name ?? "Usuario desconocido"}
                    </span>
                    {index === 0 && (
                      <Badge variant="default" className="text-xs">
                        Actual
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {new Date(version.createdAt).toLocaleString("es-CO", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {version.comment && (
                    <p className="mt-1 text-sm italic text-muted-foreground">
                      &ldquo;{version.comment}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {canRevert && index !== 0 && (
                <RevertButton articleId={article.id} versionId={version.id} slug={slug} />
              )}
            </div>
            {index < article.versions.length - 1 && <Separator />}
          </div>
        ))}
      </div>
    </main>
  );
}
