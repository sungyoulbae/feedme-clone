"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type UpdateProfileState = { status: "idle" | "saved" | "error"; message?: string };

const MAX_DISPLAY_NAME_LENGTH = 50;

export async function updateDisplayName(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) return { status: "error", message: "로그인이 필요합니다." };

  const displayName = String(formData.get("display_name") ?? "").trim();
  if (displayName.length > MAX_DISPLAY_NAME_LENGTH) {
    return { status: "error", message: `표시 이름은 ${MAX_DISPLAY_NAME_LENGTH}자 이하로 입력해 주세요.` };
  }

  // RLS limits this to the caller's own row; the database moves updated_at.
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName || null })
    .eq("id", userId);
  if (error) return { status: "error", message: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };

  revalidatePath("/settings");
  return { status: "saved" };
}
