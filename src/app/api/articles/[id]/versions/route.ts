import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const versions = await prisma.articleVersion.findMany({
    where: { articleId: id },
    orderBy: { createdAt: "desc" },
    include: {
      editor: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  return NextResponse.json(versions);
}
