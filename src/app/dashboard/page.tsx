import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/getUser";

export default async function DashboardIndexPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  if (user.role === "ADMIN") redirect("/dashboard/admin");
  if (user.role === "MODERATOR") redirect("/dashboard/moderador");
  redirect("/dashboard/editor");
}
