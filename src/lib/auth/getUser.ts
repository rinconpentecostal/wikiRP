"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  return prisma.user.findUnique({ where: { id: user.id } });
}

export async function requireAuth() {
  const user = await getAuthUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireRole(minRole: "USER" | "EDITOR" | "MODERATOR" | "ADMIN") {
  const user = await requireAuth();
  const hierarchy = { USER: 0, EDITOR: 1, MODERATOR: 2, ADMIN: 3 };
  if (hierarchy[user.role] < hierarchy[minRole]) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
