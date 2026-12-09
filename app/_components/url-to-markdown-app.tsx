"use client";

import { useMemo } from "react";

import { ConvertFailure, ConvertLoading, PageResult, UrlForm, useConvert } from "@/features/convert";
import { buildMarkdownDocument, ExportPanel } from "@/features/export";

export function UrlToMarkdownApp() {
  const { state, convert, reset } = useConvert();
  const page = state.status === "done" && state.result.ok ? state.result.page : null;
  const source = useMemo(() => (page ? buildMarkdownDocument(page) : ""), [page]);

  return (
    <div className="flex flex-col gap-6">
      <UrlForm pending={state.status === "loading"} onSubmit={convert} onClear={reset} />
      {state.status === "loading" && <ConvertLoading />}
      {state.status === "done" && !state.result.ok && <ConvertFailure result={state.result} />}
      {page && <PageResult page={page} source={source} actions={<ExportPanel key={page.url} page={page} />} />}
    </div>
  );
}
