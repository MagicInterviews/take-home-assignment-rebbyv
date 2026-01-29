import { createClient } from "@/utils/server";

/**
 * Checks if the current authenticated user is an admin.
 * Returns false if user is not authenticated or not an admin.
 */
export async function isAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  return Boolean(admin);
}
