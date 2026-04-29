import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/getUser";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, { params }: Params) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    if (article.authorId !== user.id && !["EDITOR", "MODERATOR", "ADMIN"].includes(user.role))
      return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
    if (!["DRAFT", "REJECTED"].includes(article.status))
      return NextResponse.json(
        { error: "El artículo no puede enviarse a revisión en su estado actual" },
        { status: 400 }
      );

    const updated = await prisma.article.update({
      where: { id },
      data: { status: "IN_REVIEW" },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
