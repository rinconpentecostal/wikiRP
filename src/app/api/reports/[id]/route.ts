import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["RESOLVED", "DISMISSED"]),
  notes: z.string().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let user;
  try {
    user = await requireRole("MODERATOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (report.status !== "PENDING")
    return NextResponse.json({ error: "Already resolved" }, { status: 409 });

  const updated = await prisma.report.update({
    where: { id },
    data: {
      status: parsed.data.action,
      handledById: user.id,
      handledAt: new Date(),
      notes: parsed.data.notes,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: `REPORT_${parsed.data.action}`,
      target: "Report",
      targetId: id,
      metadata: parsed.data.notes ? { notes: parsed.data.notes } : undefined,
    },
  });

  return NextResponse.json(updated);
}
