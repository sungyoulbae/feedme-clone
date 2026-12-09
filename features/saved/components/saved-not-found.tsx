import { SearchXIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export function SavedNotFound() {
  return (
    <Card>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>글을 찾을 수 없습니다</EmptyTitle>
          <EmptyDescription>삭제되었거나 볼 수 없는 글입니다.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/saved" className={buttonVariants({ variant: "outline", size: "sm" })}>
            저장한 글로 가기
          </Link>
        </EmptyContent>
      </Empty>
    </Card>
  );
}
