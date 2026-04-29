import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";

interface Params {
  params: Promise<{ id: string; versionId: string }>;
}

export async function POST(_req: Request, { params }: Params) {
  try {
    const editor = await requireRole("EDITOR");
    const { id, versionId } = await params;

    const version = await prisma.articleVersion.findUnique({
      where: { id: versionId },
    });
    if (!version || version.articleId !== id)
      return NextResponse.json({ error: "Versión no encontrada" }, { status: 404 });

    await prisma.articleVersion.create({
      data: {
        articleId: id,
        content: version.content as never,
        editorId: editor.id,
        comment: `Revertido a versión del ${version.createdAt.toLocaleDateString("es-CO")}`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if ((error as Error).message === "UNAUTHORIZED")
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    if ((error as Error).message === "FORBIDDEN")
      return NextResponse.json({ error: "Se requiere rol Editor o superior" }, { status: 403 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
