export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth/getUser";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArticleCard } from "@/components/wiki/ArticleCard";
import { ContributionBadges } from "@/components/perfil/ContributionBadges";
import { timeAgo } from "@/lib/timeAgo";
import { CalendarDays, FileText, CheckCircle } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id }, select: { name: true, email: true } });
  if (!user) return { title: "Perfil no encontrado" };
  return { title: `Perfil de ${user.name ?? user.email}` };
}

const ROLE_LABELS: Record<string, string> = {
  USER: "Usuario",
  EDITOR: "Editor",
  MODERATOR: "Moderador",
  ADMIN: "Administrador",
};

const ROLE_VARIANTS: Record<string, "default" | "secondary" | "outline"> = {
  USER: "outline",
  EDITOR: "secondary",
  MODERATOR: "default",
  ADMIN: "default",
};

export default async function UserProfilePage({ params }: Props) {
  const { id } = await params;

  const [profileUser, currentUser] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        role: true,
        approvedEdits: true,
        createdAt: true,
        blocked: true,
        _count: { select: { articlesAuthored: true } },
      },
    }),
    getAuthUser(),
  ]);

  if (!profileUser) notFound();

  const articles = await prisma.article.findMany({
    where: {
      authorId: id,
      status:
        currentUser && ["EDITOR", "MODERATOR", "ADMIN"].includes(currentUser.role)
          ? undefined
          : "PUBLISHED",
    },
    orderBy: { updatedAt: "desc" },
    take: 12,
    select: {
      slug: true,
      title: true,
      excerpt: true,
      category: true,
      updatedAt: true,
      status: true,
    },
  });

  return (
    <main className="container max-w-screen-lg px-4 py-8">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row">
        <Avatar className="h-20 w-20 shrink-0">
          <AvatarImage src={profileUser.avatarUrl ?? ""} />
          <AvatarFallback className="text-2xl">
            {profileUser.name?.[0]?.toUpperCase() ?? "U"}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{profileUser.name ?? profileUser.email}</h1>
            <Badge variant={ROLE_VARIANTS[profileUser.role] ?? "outline"}>
              {ROLE_LABELS[profileUser.role] ?? profileUser.role}
            </Badge>
            {profileUser.blocked && <Badge variant="destructive">Bloqueado</Badge>}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              Miembro desde {timeAgo(profileUser.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <FileText className="h-4 w-4" />
              {profileUser._count.articlesAuthored} artículo
              {profileUser._count.articlesAuthored !== 1 ? "s" : ""} creados
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4" />
              {profileUser.approvedEdits} edición{profileUser.approvedEdits !== 1 ? "es" : ""}{" "}
              aprobada{profileUser.approvedEdits !== 1 ? "s" : ""}
            </span>
          </div>

          <ContributionBadges approvedEdits={profileUser.approvedEdits} />
        </div>
      </div>

      <Separator className="mb-6" />

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Artículos de {profileUser.name ?? "este usuario"}
        </h2>

        {articles.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {currentUser?.id === id
              ? "Aún no has creado artículos. "
              : "Este usuario aún no ha publicado artículos."}
            {currentUser?.id === id && (
              <Link href="/editor/nuevo" className="text-primary underline underline-offset-4">
                Crea tu primer artículo
              </Link>
            )}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
