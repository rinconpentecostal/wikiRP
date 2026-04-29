import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/getUser";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2).max(60).optional(),
  avatarUrl: z.string().url().max(500).optional().nullable(),
});

export async function PUT(req: Request) {
  let user;
  try {
    user = await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: parsed.data,
    select: { id: true, name: true, avatarUrl: true, email: true },
  });

  return NextResponse.json(updated);
}
