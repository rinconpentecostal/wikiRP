import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/getUser";
import { Navbar } from "@/components/layout/Navbar";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { BookOpen, Flag, Users, BarChart3, ClipboardList, Newspaper } from "lucide-react";

const ROLE_HIERARCHY: Record<string, number> = { USER: 0, EDITOR: 1, MODERATOR: 2, ADMIN: 3 };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user || ROLE_HIERARCHY[user.role] < ROLE_HIERARCHY["EDITOR"]) redirect("/login");

  const isAdmin = user.role === "ADMIN";
  const isMod = ["MODERATOR", "ADMIN"].includes(user.role);

  return (
    <>
      <Navbar />
      <div className="container max-w-screen-xl px-4 py-8">
        <div className="flex flex-col gap-8 md:flex-row">
          {/* Sidebar */}
          <aside className="shrink-0 md:w-52">
            <nav className="flex flex-col gap-1">
              <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Panel
              </p>
              <Link
                href="/dashboard/editor"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "justify-start gap-2"
                )}
              >
                <ClipboardList className="h-4 w-4" /> Cola de revisión
              </Link>
              <Link
                href="/dashboard/articulos"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "justify-start gap-2"
                )}
              >
                <Newspaper className="h-4 w-4" /> Artículos
              </Link>
              {isMod && (
                <Link
                  href="/dashboard/moderador"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "justify-start gap-2"
                  )}
                >
                  <Flag className="h-4 w-4" /> Reportes
                </Link>
              )}
              {isAdmin && (
                <>
                  <Separator className="my-2" />
                  <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Admin
                  </p>
                  <Link
                    href="/dashboard/admin"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "justify-start gap-2"
                    )}
                  >
                    <Users className="h-4 w-4" /> Usuarios
                  </Link>
                  <Link
                    href="/dashboard/admin/stats"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "justify-start gap-2"
                    )}
                  >
                    <BarChart3 className="h-4 w-4" /> Estadísticas
                  </Link>
                </>
              )}
              <Separator className="my-2" />
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "justify-start gap-2"
                )}
              >
                <BookOpen className="h-4 w-4" /> Ir a la wiki
              </Link>
            </nav>
          </aside>

          {/* Main content */}
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </>
  );
}
