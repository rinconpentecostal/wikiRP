import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/getUser";
import { updateArticleSchema } from "@/lib/validations/article";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, role: true } },
      versions: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  return NextResponse.json(article);
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = updateArticleSchema.parse(body);

    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    const canEdit =
      article.authorId === user.id || ["EDITOR", "MODERATOR", "ADMIN"].includes(user.role);
    if (!canEdit) return NextResponse.json({ error: "Sin permisos" }, { status: 403 });

    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...(data.title ? { title: data.title } : {}),
        ...(data.excerpt !== undefined ? { excerpt: data.excerpt } : {}),
        ...(data.fuentes ? { fuentes: data.fuentes } : {}),
        ...(data.coverImage !== undefined ? { coverImage: data.coverImage || null } : {}),
        status: article.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
        versions: data.content
          ? {
              create: {
                content: data.content,
                editorId: user.id,
                comment: data.comment ?? null,
              },
            }
          : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    const canDelete = article.authorId === user.id || ["MODERATOR", "ADMIN"].includes(user.role);
    if (!canDelete) return NextResponse.json({ error: "Sin permisos" }, { status: 403 });

    await prisma.article.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
