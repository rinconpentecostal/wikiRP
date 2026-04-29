export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/wiki/ArticleCard";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Artículos que necesitan información",
  description:
    "Artículos incompletos de la enciclopedia Rincón Pentecostal que puedes ayudar a mejorar.",
};

export default async function StubsPage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", isStub: true },
    orderBy: { updatedAt: "desc" },
    select: {
      slug: true,
      title: true,
      excerpt: true,
      category: true,
      updatedAt: true,
      author: { select: { name: true } },
    },
  });

  return (
    <main className="container max-w-screen-xl px-4 py-8">
      <div className="mb-8 flex items-start gap-3">
        <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-yellow-500" />
        <div>
          <h1 className="text-3xl font-bold">Artículos que necesitan información</h1>
          <p className="mt-1 text-muted-foreground">
            Estos artículos están incompletos. Tu conocimiento puede marcar la diferencia —
            cualquier usuario registrado puede editarlos.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {articles.length} artículo{articles.length !== 1 ? "s" : ""} pendiente
            {articles.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg border py-20 text-center">
          <p className="text-muted-foreground">¡No hay artículos pendientes por completar!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      )}
    </main>
  );
}
