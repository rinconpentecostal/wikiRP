import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category");
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 50);

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (category) where.category = category;

  let articles;
  let total;

  if (q.length >= 2) {
    // Full-text search con tsvector de PostgreSQL
    const tsQuery = q
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w + ":*")
      .join(" & ");

    const [rows, countRows] = await Promise.all([
      prisma.$queryRaw<
        Array<{
          id: string;
          slug: string;
          title: string;
          excerpt: string | null;
          category: string;
          updatedAt: Date;
          rank: number;
        }>
      >`
        SELECT id, slug, title, excerpt, category, "updatedAt",
               ts_rank(search_vector, to_tsquery('spanish', ${tsQuery})) AS rank
        FROM articles
        WHERE status = 'PUBLISHED'
          ${category ? prisma.$queryRaw`AND category = ${category}::\"ArticleCategory\"` : prisma.$queryRaw``}
          AND search_vector @@ to_tsquery('spanish', ${tsQuery})
        ORDER BY rank DESC, "updatedAt" DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
      `,
      prisma.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(*)::bigint AS count FROM articles
        WHERE status = 'PUBLISHED'
          ${category ? prisma.$queryRaw`AND category = ${category}::\"ArticleCategory\"` : prisma.$queryRaw``}
          AND search_vector @@ to_tsquery('spanish', ${tsQuery})
      `,
    ]);

    articles = rows;
    total = Number(countRows[0]?.count ?? 0);
  } else {
    // Sin query: listar recientes
    [articles, total] = await Promise.all([
      prisma.article.findMany({
        where: where as never,
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          category: true,
          updatedAt: true,
        },
      }),
      prisma.article.count({ where: where as never }),
    ]);
  }

  return NextResponse.json({
    articles,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
    query: q,
  });
}
