import Link from "next/link";
import { getAuthUser } from "@/lib/auth/getUser";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MiniSearchBar } from "@/components/layout/MiniSearchBar";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { BookOpen, PenLine, LayoutDashboard, LogOut, User, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLE_LABELS: Record<string, string> = {
  USER: "Usuario",
  EDITOR: "Editor",
  MODERATOR: "Moderador",
  ADMIN: "Admin",
};

async function logoutAction() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function Navbar() {
  const user = await getAuthUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-xl items-center gap-4 px-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-bold">
          <BookOpen className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">Rincón Pentecostal</span>
          <span className="sm:hidden">RP</span>
        </Link>

        <MobileMenu isLoggedIn={!!user} />

        {/* Search — ocupa el espacio central */}
        <div className="max-w-sm flex-1">
          <MiniSearchBar />
        </div>

        {/* Nav links */}
        <nav className="hidden items-center gap-1 text-sm md:flex">
          <Link href="/estructura" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Estructura
          </Link>
          <Link
            href="/categoria/pastor"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Pastores
          </Link>
          <Link
            href="/categoria/sede"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sedes
          </Link>
          <Link href="/stub" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Esbozos
          </Link>
          <Link href="/recientes" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Recientes
          </Link>
        </nav>

        {/* Auth area */}
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href="/editor/nuevo"
                className={cn(buttonVariants({ size: "sm" }), "hidden sm:flex")}
              >
                <PenLine className="mr-1.5 h-3.5 w-3.5" />
                Nuevo artículo
              </Link>

              <NotificationBell />

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatarUrl ?? ""} />
                    <AvatarFallback>{user.name?.[0]?.toUpperCase() ?? "U"}</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="truncate text-sm font-medium">{user.name ?? user.email}</p>
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {ROLE_LABELS[user.role] ?? user.role}
                    </Badge>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link href={`/usuarios/${user.id}`} className="flex w-full items-center gap-2">
                      <User className="h-4 w-4" /> Mi perfil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link href="/perfil/editar" className="flex w-full items-center gap-2">
                      <Settings className="h-4 w-4" /> Editar perfil
                    </Link>
                  </DropdownMenuItem>
                  {["EDITOR", "MODERATOR", "ADMIN"].includes(user.role) && (
                    <DropdownMenuItem>
                      <Link href="/dashboard/editor" className="flex w-full items-center gap-2">
                        <LayoutDashboard className="h-4 w-4" /> Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <form action={logoutAction} className="w-full">
                      <button
                        type="submit"
                        className="flex w-full items-center gap-2 text-destructive"
                      >
                        <LogOut className="h-4 w-4" /> Cerrar sesión
                      </button>
                    </form>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                Ingresar
              </Link>
              <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
