import { BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

import { formatSavedAt } from "../format";
import type { SavedArticleSummary } from "../types";

function siteLabel(item: SavedArticleSummary) {
  if (item.site) return item.site;
  try {
    return new URL(item.url).hostname;
  } catch {
    return item.url;
  }
}

export function SavedList({ items }: { items: SavedArticleSummary[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle>아직 저장한 글이 없습니다</EmptyTitle>
            <EmptyDescription>변환한 글에서 저장을 누르면 여기에 모입니다.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              글 변환하러 가기
            </Link>
          </EmptyContent>
        </Empty>
      </Card>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <ul className="divide-y" aria-label="저장한 글 목록">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/saved/${item.id}`}
              className="flex flex-col gap-1 px-(--card-spacing) py-3.5 transition-colors hover:bg-muted"
            >
              <span className="font-semibold leading-snug [overflow-wrap:anywhere]">{item.title}</span>
              <span className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                {[siteLabel(item), `${formatSavedAt(item.savedAt)} 저장`].map((part, index) => (
                  <Fragment key={index}>
                    {index > 0 && <span aria-hidden>·</span>}
                    <span>{part}</span>
                  </Fragment>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
