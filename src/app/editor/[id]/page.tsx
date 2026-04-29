import { ArticleForm } from "@/components/editor/ArticleForm";
import { requireAuth } from "@/lib/auth/getUser";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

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
    include: { versions: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  if (!article) notFound();

  const canEdit =
    article.authorId === user.id || ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role);

  if (!canEdit) redirect("/");

  const latestVersion = article.versions[0];

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      <ArticleForm
        articleId={id}
        initialData={{
          title: article.title,
          category: article.category as never,
          fuentes: article.fuentes ?? "",
          excerpt: article.excerpt ?? "",
          content: latestVersion?.content as never,
          status: article.status,
        }}
      />
    </main>
  );
}
