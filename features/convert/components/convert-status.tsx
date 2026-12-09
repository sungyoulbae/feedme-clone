import { InfoIcon, TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import type { ConvertResult } from "../types";

export function ConvertLoading() {
  return (
    <Card aria-busy="true" aria-label="변환 중">
      <CardHeader className="flex flex-col gap-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-2/5" />
      </CardHeader>
      <Separator />
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
      </CardContent>
    </Card>
  );
}

type Failure = Exclude<ConvertResult, { ok: true }>;

export function ConvertFailure({ result }: { result: Failure }) {
  if (result.reason === "no-content") {
    return (
      <Alert role="status">
        <InfoIcon />
        <AlertTitle>본문을 찾지 못했습니다</AlertTitle>
        <AlertDescription>
          페이지는 열렸지만 추출할 글이 없습니다. 스크립트로 내용을 그리는 페이지일 수 있습니다.
        </AlertDescription>
      </Alert>
    );
  }

  if (result.reason === "invalid-url") {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>올바른 URL이 아닙니다</AlertTitle>
        <AlertDescription>http 또는 https로 시작하는 주소를 넣어 주세요.</AlertDescription>
      </Alert>
    );
  }

  const cause = result.status ? `사이트가 오류로 응답했습니다(HTTP ${result.status}). ` : "";
  return (
    <Alert variant="destructive">
      <TriangleAlertIcon />
      <AlertTitle>이 페이지를 가져올 수 없습니다</AlertTitle>
      <AlertDescription>{cause}주소를 확인하거나 다른 페이지로 시도해 주세요.</AlertDescription>
    </Alert>
  );
}
