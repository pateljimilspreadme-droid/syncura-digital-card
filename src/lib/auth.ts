import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { AdminUser } from "@/types/database";

/**
 * Fetches the currently authenticated active admin on the server.
 * Returns null if unauthenticated, inactive, or Supabase is not configured.
 */
export async function getCurrentAdmin(): Promise<AdminUser | null> {
  await connection();

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("id, email, full_name, is_active, created_at")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  return admin;
}

/**
 * Server-side authorization guard for protected Admin Server Components and Actions.
 * Do not rely on proxy/middleware alone.
 */
export async function requireAdmin(): Promise<AdminUser> {
  await connection();

  if (!isSupabaseConfigured()) {
    redirect("/admin/login?error=config");
  }

  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login?error=unauthorized");
  }

  return admin;
}
