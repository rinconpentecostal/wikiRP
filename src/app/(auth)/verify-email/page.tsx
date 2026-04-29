import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MailCheck } from "lucide-react";
import Link from "next/link";

export default function VerifyEmailPage({ searchParams }: { searchParams: { email?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md border-muted/50 text-center shadow-lg">
        <CardHeader className="space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <MailCheck className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Revisa tu correo</CardTitle>
          <CardDescription className="text-base">
            Hemos enviado un enlace de confirmación a:
            <br />
            <span className="font-semibold text-foreground">
              {searchParams?.email || "tu correo electrónico"}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Haz clic en el enlace del correo para verificar tu cuenta y poder acceder a la
            plataforma. Si no lo encuentras, revisa tu carpeta de spam.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "outline" }), "w-full justify-center")}
          >
            Volver al inicio de sesión
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
