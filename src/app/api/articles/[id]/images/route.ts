import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";

const ROLE_HIERARCHY: Record<string, number> = { USER: 0, EDITOR: 1, MODERATOR: 2, ADMIN: 3 };

const addSchema = z.object({ url: z.string().url() });
const removeSchema = z.object({ url: z.string().url() });

async function authorize(userId: string, userRole: string, articleId: string) {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { authorId: true },
  });
  if (!article) return null;
  const canEdit =
    article.authorId === userId || ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY["EDITOR"];
  return canEdit ? article : null;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  const article = await authorize(user.id, user.role, id);
  if (!article) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const parsed = addSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "URL inválida" }, { status: 400 });

  const updated = await prisma.article.update({
    where: { id },
    data: { images: { push: parsed.data.url } },
    select: { images: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  const article = await authorize(user.id, user.role, id);
  if (!article) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const parsed = removeSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "URL inválida" }, { status: 400 });

  const current = await prisma.article.findUnique({ where: { id }, select: { images: true } });
  if (!current) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const updated = await prisma.article.update({
    where: { id },
    data: { images: { set: current.images.filter((img) => img !== parsed.data.url) } },
    select: { images: true },
  });

  return NextResponse.json(updated);
}
