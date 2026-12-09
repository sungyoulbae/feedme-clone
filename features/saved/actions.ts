"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import { toRow } from "./rows";
import type { ArticleSnapshot } from "./types";

export type SaveResult =
  | { ok: true; replaced: boolean }
  | { ok: false; reason: "signed-out" | "error" };

async function signedInClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims.sub ?? null };
}

/** When the caller already saved this URL, the time of that save; otherwise null. */
export async function getSavedAt(url: string): Promise<string | null> {
  const { supabase, userId } = await signedInClient();
  if (!userId) return null;
  const { data } = await supabase.from("saved_articles").select("saved_at").eq("url", url).maybeSingle();
  return data?.saved_at ?? null;
}

/** Saves the snapshot, replacing the caller's earlier save of the same URL. */
export async function saveArticle(snapshot: ArticleSnapshot): Promise<SaveResult> {
  const { supabase, userId } = await signedInClient();
  if (!userId) return { ok: false, reason: "signed-out" };

  const { data: existing } = await supabase
    .from("saved_articles")
    .select("id")
    .eq("url", snapshot.url)
    .maybeSingle();

  // One row per (user, url): a re-save replaces the snapshot and moves saved_at to now.
  const { error } = await supabase
    .from("saved_articles")
    .upsert(
      { ...toRow(snapshot), user_id: userId, saved_at: new Date().toISOString() },
      { onConflict: "user_id,url" }
    );
  if (error) return { ok: false, reason: "error" };

  revalidatePath("/saved", "layout");
  return { ok: true, replaced: Boolean(existing) };
}

/** Deletes one of the caller's saved articles. RLS keeps other users' rows out of reach. */
export async function deleteSavedArticle(id: string): Promise<{ ok: boolean }> {
  const { supabase, userId } = await signedInClient();
  if (!userId) return { ok: false };
  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  if (error) return { ok: false };
  revalidatePath("/saved", "layout");
  return { ok: true };
}
