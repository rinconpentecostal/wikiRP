import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.article.updateMany({
    where: { id, status: "PUBLISHED" },
    data: { views: { increment: 1 } },
  });
  return new NextResponse(null, { status: 204 });
}
