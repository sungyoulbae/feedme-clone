import { redirect } from "next/navigation";

import { SavedList } from "@/features/saved";
import { getSignedInUserId, listMySavedArticles } from "@/features/saved/server";

export default async function SavedPage() {
  // Authorize from the server-verified user, not from the proxy redirect alone.
  if (!(await getSignedInUserId())) redirect("/auth/login?next=/saved");
  const items = await listMySavedArticles();

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">저장한 글</h1>
        {items.length > 0 && (
          <p className="text-sm text-muted-foreground">{items.length.toLocaleString("ko-KR")}개 · 최근 저장한 순서</p>
        )}
      </div>
      <SavedList items={items} />
    </main>
  );
}
