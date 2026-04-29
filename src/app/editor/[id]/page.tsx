import { ArticleForm } from "@/components/editor/ArticleForm";
import { ImageGalleryEditor } from "@/components/editor/ImageGalleryEditor";
import { RelationsEditor } from "@/components/editor/RelationsEditor";
import { requireAuth } from "@/lib/auth/getUser";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { Separator } from "@/components/ui/separator";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const article = await prisma.article.findUnique({ where: { id }, select: { title: true } });
  return { title: article ? `Editar: ${article.title}` : "Artículo no encontrado" };
}

export default async function EditarArticuloPage({ params }: Props) {
  let user;
  try {
    user = await requireAuth();
  } catch {
    redirect("/login");
  }

  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      versions: { orderBy: { createdAt: "desc" }, take: 1 },
      relations: {
        select: { to: { select: { id: true, slug: true, title: true, category: true } } },
      },
      relatedBy: {
        select: { from: { select: { id: true, slug: true, title: true, category: true } } },
      },
    },
  });

  if (!article) notFound();

  const canEdit =
    article.authorId === user.id || ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role);

  if (!canEdit) redirect("/");

  const latestVersion = article.versions[0];

  return (
    <main className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <ArticleForm
        articleId={id}
        initialData={{
          title: article.title,
          category: article.category as never,
          fuentes: article.fuentes ?? "",
          excerpt: article.excerpt ?? "",
          content: latestVersion?.content as never,
          status: article.status,
          coverImage: article.coverImage ?? undefined,
        }}
      />
      <Separator />
      <ImageGalleryEditor articleId={id} initialImages={article.images} />
      <Separator />
      <RelationsEditor
        articleId={id}
        initialRelations={[
          ...article.relations.map((r) => r.to),
          ...article.relatedBy.map((r) => r.from),
        ]}
      />
    </main>
  );
}
