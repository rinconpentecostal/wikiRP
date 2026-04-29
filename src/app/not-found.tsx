import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookOpen, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="mb-2 text-8xl font-bold text-muted-foreground/20">404</p>
        <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
        <h1 className="mb-2 text-2xl font-bold">Página no encontrada</h1>
        <p className="mb-8 text-muted-foreground">
          El artículo o página que buscas no existe o fue movido.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className={cn(buttonVariants())}>
            Ir al inicio
          </Link>
          <Link href="/search" className={cn(buttonVariants({ variant: "outline" }))}>
            <Search className="mr-1.5 h-4 w-4" />
            Buscar artículos
          </Link>
        </div>
      </div>
    </div>
  );
}
