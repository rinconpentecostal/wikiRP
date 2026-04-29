import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({ isStub: z.boolean() });

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(req: Request, { params }: Params) {
  try {
    await requireRole("EDITOR");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.article.update({
    where: { id },
    data: { isStub: parsed.data.isStub },
    select: { id: true, isStub: true },
  });

  return NextResponse.json(updated);
}
