import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const relations = await prisma.articleRelation.findMany({
    where: { OR: [{ fromId: id }, { toId: id }] },
    include: {
      from: { select: { id: true, slug: true, title: true, category: true } },
      to: { select: { id: true, slug: true, title: true, category: true } },
    },
  });

  const related = relations.map((r) => (r.fromId === id ? r.to : r.from));
  return NextResponse.json(related);
}

const postSchema = z.object({
  relatedId: z.string().min(1),
  relationType: z.string().max(50).default("related"),
});

export async function POST(req: Request, { params }: Params) {
  let editor;
  try {
    editor = await requireRole("EDITOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  if (parsed.data.relatedId === id)
    return NextResponse.json(
      { error: "Un artículo no puede relacionarse consigo mismo" },
      { status: 400 }
    );

  const [from, to] = await Promise.all([
    prisma.article.findUnique({ where: { id }, select: { id: true } }),
    prisma.article.findUnique({ where: { id: parsed.data.relatedId }, select: { id: true } }),
  ]);
  if (!from || !to) return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });

  const existing = await prisma.articleRelation.findFirst({
    where: {
      OR: [
        { fromId: id, toId: parsed.data.relatedId },
        { fromId: parsed.data.relatedId, toId: id },
      ],
    },
  });
  if (existing) return NextResponse.json({ error: "Relación ya existe" }, { status: 409 });

  const relation = await prisma.articleRelation.create({
    data: { fromId: id, toId: parsed.data.relatedId, relationType: parsed.data.relationType },
  });

  await prisma.auditLog.create({
    data: { userId: editor.id, action: "ADD_ARTICLE_RELATION", target: "Article", targetId: id },
  });

  return NextResponse.json(relation, { status: 201 });
}

export async function DELETE(req: Request, { params }: Params) {
  try {
    await requireRole("EDITOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { relatedId } = await req.json();

  await prisma.articleRelation.deleteMany({
    where: {
      OR: [
        { fromId: id, toId: relatedId },
        { fromId: relatedId, toId: id },
      ],
    },
  });

  return NextResponse.json({ ok: true });
}
