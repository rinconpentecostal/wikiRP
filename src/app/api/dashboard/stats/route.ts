import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";

export async function GET() {
  try {
    await requireRole("MODERATOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    totalArticles,
    publishedArticles,
    inReviewArticles,
    draftArticles,
    totalUsers,
    pendingReports,
    recentAuditLogs,
    articlesByCategory,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { status: "IN_REVIEW" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.user.count(),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.article.groupBy({
      by: ["category"],
      where: { status: "PUBLISHED" },
      _count: true,
      orderBy: { _count: { category: "desc" } },
    }),
  ]);

  return NextResponse.json({
    articles: {
      total: totalArticles,
      published: publishedArticles,
      inReview: inReviewArticles,
      draft: draftArticles,
    },
    users: totalUsers,
    pendingReports,
    recentAuditLogs,
    articlesByCategory,
  });
}
