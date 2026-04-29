import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";

export async function GET(req: Request) {
  try {
    await requireRole("EDITOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = 20;

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where: { status: "IN_REVIEW" },
      orderBy: { updatedAt: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        excerpt: true,
        updatedAt: true,
        author: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.article.count({ where: { status: "IN_REVIEW" } }),
  ]);

  return NextResponse.json({ articles, total, page, limit });
}
