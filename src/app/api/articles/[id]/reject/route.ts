import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { rejectArticleSchema } from "@/lib/validations/article";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Params) {
  try {
    const editor = await requireRole("EDITOR");
    const { id } = await params;
    const body = await request.json();
    const { comment } = rejectArticleSchema.parse(body);

    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    if (article.status !== "IN_REVIEW")
      return NextResponse.json({ error: "El artículo no está en revisión" }, { status: 400 });

    const [updated] = await prisma.$transaction([
      prisma.article.update({ where: { id }, data: { status: "REJECTED" } }),
      prisma.auditLog.create({
        data: {
          userId: editor.id,
          action: "REJECT_ARTICLE",
          target: "article",
          targetId: id,
          metadata: { comment },
        },
      }),
      prisma.notification.create({
        data: {
          userId: article.authorId,
          title: "Artículo devuelto para revisión",
          body: `Tu artículo "${article.title}" fue devuelto. Motivo: ${comment}`,
          link: `/editor/${id}`,
        },
      }),
    ]);

    return NextResponse.json(updated);
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    if ((error as Error).message === "FORBIDDEN")
      return NextResponse.json({ error: "Se requiere rol Editor o superior" }, { status: 403 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
