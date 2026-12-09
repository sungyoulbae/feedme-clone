import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PageResult } from "@/features/convert";
import { buildMarkdownDocument, ExportPanel } from "@/features/export";
import { DeleteArticleButton, formatSavedAt } from "@/features/saved";
import { getMySavedArticle, getSignedInUserId } from "@/features/saved/server";

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  if (!(await getSignedInUserId())) redirect(`/auth/login?next=${encodeURIComponent(`/saved/${id}`)}`);

  // RLS returns nothing for another user's or a deleted article; both read as "not found".
  const article = await getMySavedArticle(id);
  if (!article) notFound();

  return (
    <main className="flex flex-col gap-4">
      <Link href="/saved" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        저장한 글
      </Link>
      <PageResult
        page={article}
        source={buildMarkdownDocument(article)}
        missingAuthorLabel="저자 정보 없음"
        extraMeta={`${formatSavedAt(article.savedAt)} 저장`}
        actions={
          <ExportPanel page={article} trailing={<DeleteArticleButton id={article.id} title={article.title} />} />
        }
      />
    </main>
  );
}
