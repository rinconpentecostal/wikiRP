import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/getUser";
import { createArticleSchema } from "@/lib/validations/article";
import { uniqueSlug } from "@/lib/slugify";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "PUBLISHED";
  const category = searchParams.get("category");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 50);

  const where = {
    status: status as never,
    ...(category ? { category: category as never } : {}),
  };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        status: true,
        featured: true,
        createdAt: true,
        updatedAt: true,
        author: { select: { id: true, name: true, avatarUrl: true } },
      },
    }),
    prisma.article.count({ where }),
  ]);

  return NextResponse.json({ articles, total, page, limit });
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = createArticleSchema.parse(body);

    const slug = await uniqueSlug(data.title, (s) =>
      prisma.article.findUnique({ where: { slug: s } }).then(Boolean)
    );

    const article = await prisma.article.create({
      data: {
        slug,
        title: data.title,
        excerpt: data.excerpt,
        category: data.category as never,
        fuentes: data.fuentes,
        coverImage: data.coverImage || null,
        status: "DRAFT",
        authorId: user.id,
        versions: {
          create: {
            content: data.content ?? {},
            editorId: user.id,
            comment: "Versión inicial",
          },
        },
      },
      include: { versions: { orderBy: { createdAt: "desc" }, take: 1 } },
    });

    return NextResponse.json(article, { status: 201 });
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    if ((error as { name?: string }).name === "ZodError")
      return NextResponse.json({ error: (error as { issues: unknown }).issues }, { status: 422 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
