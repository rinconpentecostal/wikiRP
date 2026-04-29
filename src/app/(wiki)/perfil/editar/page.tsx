export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/getUser";
import { EditProfileForm } from "@/components/perfil/EditProfileForm";

export const metadata: Metadata = { title: "Editar perfil" };

export default async function EditProfilePage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  return (
    <main className="container max-w-lg px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Editar perfil</h1>
      <EditProfileForm
        user={{ id: user.id, name: user.name ?? "", avatarUrl: user.avatarUrl ?? "" }}
      />
    </main>
  );
}
