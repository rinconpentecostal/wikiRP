import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";

const ROLE_HIERARCHY: Record<string, number> = { USER: 0, EDITOR: 1, MODERATOR: 2, ADMIN: 3 };

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  const comment = await prisma.comment.findUnique({ where: { id }, select: { authorId: true } });
  if (!comment) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const canDelete =
    comment.authorId === user.id || ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY["MODERATOR"];
  if (!canDelete) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  await prisma.comment.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
