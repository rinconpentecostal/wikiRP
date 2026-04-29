import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({ featured: z.boolean() });

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requireRole("EDITOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const article = await prisma.article.findUnique({ where: { id }, select: { status: true } });
  if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (article.status !== "PUBLISHED")
    return NextResponse.json(
      { error: "Solo se pueden destacar artículos publicados" },
      { status: 400 }
    );

  const updated = await prisma.article.update({
    where: { id },
    data: { featured: parsed.data.featured },
    select: { id: true, featured: true },
  });

  return NextResponse.json(updated);
}
