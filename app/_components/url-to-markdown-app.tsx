"use client";

import { useEffect, useMemo } from "react";

import { ConvertFailure, ConvertLoading, PageResult, UrlForm, useConvert } from "@/features/convert";
import { buildMarkdownDocument, ExportPanel } from "@/features/export";
import { SaveButton } from "@/features/saved";

type UrlToMarkdownAppProps = {
  signedIn?: boolean;
  /** Converted on first render, e.g. when sign-in brings the user back to the page they wanted to save. */
  initialUrl?: string;
};

export function UrlToMarkdownApp({ signedIn = false, initialUrl }: UrlToMarkdownAppProps) {
  const { state, convert, reset } = useConvert();
  const page = state.status === "done" && state.result.ok ? state.result.page : null;
  const source = useMemo(() => (page ? buildMarkdownDocument(page) : ""), [page]);

  useEffect(() => {
    if (initialUrl) convert(initialUrl);
  }, [initialUrl, convert]);

  return (
    <div className="flex flex-col gap-6">
      <UrlForm
        pending={state.status === "loading"}
        onSubmit={convert}
        onClear={reset}
        initialValue={initialUrl}
      />
      {state.status === "loading" && <ConvertLoading />}
      {state.status === "done" && !state.result.ok && <ConvertFailure result={state.result} />}
      {page && (
        <PageResult
          page={page}
          source={source}
          actions={
            <ExportPanel
              key={page.url}
              page={page}
              leading={<SaveButton key={page.url} page={page} signedIn={signedIn} />}
            />
          }
        />
      )}
    </div>
  );
}
