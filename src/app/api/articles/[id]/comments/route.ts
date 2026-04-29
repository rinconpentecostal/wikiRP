import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";

const postSchema = z.object({ body: z.string().min(1).max(2000) });

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const comments = await prisma.comment.findMany({
    where: { articleId: id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatarUrl: true } },
    },
  });
  return NextResponse.json(comments);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (user.blocked) return NextResponse.json({ error: "Cuenta bloqueada" }, { status: 403 });

  const { id } = await params;
  const parsed = postSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });

  const article = await prisma.article.findUnique({
    where: { id },
    select: { id: true, status: true, title: true, slug: true, authorId: true },
  });
  if (!article || article.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });
  }

  const comment = await prisma.comment.create({
    data: { articleId: id, authorId: user.id, body: parsed.data.body },
    select: {
      id: true,
      body: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  // Notify article author (unless they're the one commenting)
  if (article.authorId !== user.id) {
    await prisma.notification.create({
      data: {
        userId: article.authorId,
        title: "Nuevo comentario",
        body: `${user.name ?? "Un usuario"} comentó en "${article.title}"`,
        link: `/wiki/${article.slug}#comentarios`,
      },
    });
  }

  return NextResponse.json(comment, { status: 201 });
}
