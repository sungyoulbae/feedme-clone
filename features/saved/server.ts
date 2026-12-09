import "server-only";

import { createClient } from "@/lib/supabase/server";

import { fromRow, SAVED_ARTICLE_COLUMNS, type SavedArticleRow } from "./rows";
import type { SavedArticle, SavedArticleSummary } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The signed-in user's id from the server-verified session, or null. */
export async function getSignedInUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
}

/** The caller's saved articles, newest save first. RLS limits rows to the caller. */
export async function listMySavedArticles(): Promise<SavedArticleSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, title, site, url, saved_at")
    .order("saved_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    site: row.site,
    url: row.url,
    savedAt: row.saved_at,
  }));
}

/** One of the caller's saved articles. Another user's or a deleted id reads as null. */
export async function getMySavedArticle(id: string): Promise<SavedArticle | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select(SAVED_ARTICLE_COLUMNS)
    .eq("id", id)
    .maybeSingle<SavedArticleRow>();
  if (error) throw error;
  return data ? fromRow(data) : null;
}
