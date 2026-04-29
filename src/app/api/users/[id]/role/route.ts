import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({
  role: z.enum(["USER", "EDITOR", "MODERATOR", "ADMIN"]),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin;
  try {
    admin = await requireRole("ADMIN");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (id === admin.id)
    return NextResponse.json({ error: "Cannot change your own role" }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const updated = await prisma.user.update({ where: { id }, data: { role: parsed.data.role } });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: "USER_ROLE_CHANGED",
      target: "User",
      targetId: id,
      metadata: { from: target.role, to: parsed.data.role },
    },
  });

  return NextResponse.json({ id: updated.id, role: updated.role });
}
