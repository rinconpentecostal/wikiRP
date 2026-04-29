import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({ blocked: z.boolean() });

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let mod;
  try {
    mod = await requireRole("MODERATOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (id === mod.id) return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (["ADMIN", "MODERATOR"].includes(target.role)) {
    return NextResponse.json({ error: "Cannot block moderators or admins" }, { status: 403 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { blocked: parsed.data.blocked },
  });

  await prisma.auditLog.create({
    data: {
      userId: mod.id,
      action: parsed.data.blocked ? "USER_BLOCKED" : "USER_UNBLOCKED",
      target: "User",
      targetId: id,
    },
  });

  return NextResponse.json({ id: updated.id, blocked: updated.blocked });
}
