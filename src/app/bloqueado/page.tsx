import { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ShieldX } from "lucide-react";

export const metadata: Metadata = { title: "Cuenta suspendida" };

export default function BlockedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <ShieldX className="mx-auto mb-4 h-14 w-14 text-destructive" />
        <h1 className="mb-2 text-2xl font-bold">Cuenta suspendida</h1>
        <p className="mb-6 text-muted-foreground">
          Tu cuenta ha sido suspendida por un moderador. Si crees que es un error, puedes contactar
          al equipo de Rincón Pentecostal.
        </p>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
