import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({
  articleId: z.string().min(1),
  reason: z.string().min(10).max(500),
});

export async function POST(req: Request) {
  let user;
  try {
    user = await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { articleId, reason } = parsed.data;

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { id: true },
  });
  if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });

  const existing = await prisma.report.findFirst({
    where: { articleId, reportedById: user.id, status: "PENDING" },
  });
  if (existing) return NextResponse.json({ error: "Ya reportaste este artículo" }, { status: 409 });

  const report = await prisma.report.create({
    data: { articleId, reportedById: user.id, reason },
  });

  return NextResponse.json(report, { status: 201 });
}
