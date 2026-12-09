import "server-only";

import { createClient } from "@/lib/supabase/server";

export type Profile = {
  email: string;
  display_name: string | null;
  created_at: string;
  updated_at: string;
};

/** The signed-in user's own profile, or null when no server-verified user exists. */
export async function getMyProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from("profiles")
    .select("email, display_name, created_at, updated_at")
    .eq("id", userId)
    .single<Profile>();
  return data;
}
