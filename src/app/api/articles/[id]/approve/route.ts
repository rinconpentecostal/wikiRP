import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";

const AUTO_PROMOTE_THRESHOLD = 10;

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, { params }: Params) {
  try {
    const editor = await requireRole("EDITOR");
    const { id } = await params;

    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    if (article.status !== "IN_REVIEW")
      return NextResponse.json({ error: "El artículo no está en revisión" }, { status: 400 });

    const author = await prisma.user.findUnique({
      where: { id: article.authorId },
      select: { id: true, role: true, approvedEdits: true },
    });

    const newApprovedEdits = (author?.approvedEdits ?? 0) + 1;
    const shouldPromote = author?.role === "USER" && newApprovedEdits >= AUTO_PROMOTE_THRESHOLD;

    const updated = await prisma.$transaction(async (tx) => {
      const updatedArticle = await tx.article.update({
        where: { id },
        data: { status: "PUBLISHED" },
      });

      await tx.user.update({
        where: { id: article.authorId },
        data: {
          approvedEdits: { increment: 1 },
          ...(shouldPromote ? { role: "EDITOR" } : {}),
        },
      });

      await tx.auditLog.create({
        data: { userId: editor.id, action: "APPROVE_ARTICLE", target: "article", targetId: id },
      });

      await tx.notification.create({
        data: {
          userId: article.authorId,
          title: "¡Artículo aprobado!",
          body: `Tu artículo "${article.title}" fue aprobado y ya está publicado.`,
          link: `/wiki/${article.slug}`,
        },
      });

      if (shouldPromote) {
        await tx.notification.create({
          data: {
            userId: article.authorId,
            title: "¡Felicidades! Ahora eres Editor",
            body: `Has alcanzado ${AUTO_PROMOTE_THRESHOLD} ediciones aprobadas. Tu rol fue ascendido a Editor.`,
            link: `/usuarios/${article.authorId}`,
          },
        });
        await tx.auditLog.create({
          data: {
            userId: editor.id,
            action: "AUTO_PROMOTE_EDITOR",
            target: "User",
            targetId: article.authorId,
            metadata: { approvedEdits: newApprovedEdits },
          },
        });
      }

      return updatedArticle;
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    if ((error as Error).message === "FORBIDDEN")
      return NextResponse.json({ error: "Se requiere rol Editor o superior" }, { status: 403 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
