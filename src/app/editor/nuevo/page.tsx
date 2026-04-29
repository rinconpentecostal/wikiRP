import { ArticleForm } from "@/components/editor/ArticleForm";
import { requireAuth } from "@/lib/auth/getUser";
import { redirect } from "next/navigation";

export const metadata = { title: "Nuevo artículo" };

export default async function NuevoArticuloPage() {
  try {
    await requireAuth();
  } catch {
    redirect("/login?redirect=/editor/nuevo");
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      <ArticleForm />
    </main>
  );
}
