"use client";

import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

import { getSavedAt, saveArticle } from "../actions";
import { formatSavedAt } from "../format";
import type { ArticleSnapshot } from "../types";

type SaveButtonProps = {
  page: ArticleSnapshot;
  signedIn: boolean;
};

type Status = { kind: "checking" } | { kind: "new" } | { kind: "saved-before"; savedAt: string } | { kind: "just-saved" };

/** Login path that brings the user back to this URL converted again on the home screen. */
export function loginPathForSave(url: string) {
  return `/auth/login?next=${encodeURIComponent(`/?url=${encodeURIComponent(url)}`)}`;
}

export function SaveButton({ page, signedIn }: SaveButtonProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(signedIn ? { kind: "checking" } : { kind: "new" });
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    getSavedAt(page.url).then((savedAt) => {
      if (active) setStatus(savedAt ? { kind: "saved-before", savedAt } : { kind: "new" });
    });
    return () => {
      active = false;
    };
  }, [page.url, signedIn]);

  async function save() {
    if (!signedIn) {
      router.push(loginPathForSave(page.url));
      return;
    }
    setPending(true);
    const result = await saveArticle(page);
    setPending(false);
    if (!result.ok) {
      if (result.reason === "signed-out") {
        router.push(loginPathForSave(page.url));
        return;
      }
      toast.add({ title: "저장하지 못했습니다", description: "잠시 후 다시 시도해 주세요.", type: "error" });
      return;
    }
    setStatus({ kind: "just-saved" });
    toast.add({
      title: result.replaced ? "저장한 글을 지금 내용으로 바꿨습니다" : "저장했습니다",
      type: "success",
      actionProps: { children: "저장한 글 보기", onClick: () => router.push("/saved") },
    });
  }

  const justSaved = status.kind === "just-saved";

  return (
    <>
      <Button size="sm" onClick={save} disabled={pending || justSaved || status.kind === "checking"}>
        {justSaved ? (
          <BookmarkCheckIcon data-icon="inline-start" aria-hidden />
        ) : (
          <BookmarkIcon data-icon="inline-start" aria-hidden />
        )}
        {justSaved ? "저장됨" : status.kind === "saved-before" ? "다시 저장" : "저장"}
      </Button>
      {status.kind === "saved-before" && (
        // Takes its own line under the action row (the row wraps).
        <p className="order-last w-full text-sm text-muted-foreground">
          {formatSavedAt(status.savedAt)}에 저장한 글입니다. 다시 저장하면 지금 변환한 내용으로 바뀝니다.
        </p>
      )}
    </>
  );
}
