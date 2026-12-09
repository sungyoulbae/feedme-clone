import { Fragment, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { ConvertedPage } from "../types";

type PageResultProps = {
  page: ConvertedPage;
  /** Markdown text shown in the source tab. */
  source: string;
  /** Actions placed between the header and the body. */
  actions?: ReactNode;
  /** Extra line under the meta line, such as when the page was saved. */
  extraMeta?: ReactNode;
  /** Shown in the author slot when the page has no author; omitted otherwise. */
  missingAuthorLabel?: string;
};

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function formatPublished(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function PageResult({ page, source, actions, extraMeta, missingAuthorLabel }: PageResultProps) {
  const author = page.author || missingAuthorLabel;
  const meta = [
    author && <span key="author" data-meta="author">{author}</span>,
    page.site && page.site !== page.author && <span key="site" data-meta="site">{page.site}</span>,
    page.published && <span key="published" data-meta="published">{formatPublished(page.published)}</span>,
    <a
      key="source"
      data-meta="source"
      href={page.url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4 break-all"
    >
      {displayUrl(page.url)}
    </a>,
  ].filter(Boolean);

  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2} className="text-xl leading-snug font-semibold">
          {page.title}
        </CardTitle>
        <CardDescription className="flex flex-wrap gap-x-2 gap-y-1">
          {meta.map((item, index) => (
            <Fragment key={index}>
              {index > 0 && <span aria-hidden>·</span>}
              {item}
            </Fragment>
          ))}
        </CardDescription>
        {extraMeta && <CardDescription>{extraMeta}</CardDescription>}
      </CardHeader>
      {actions && (
        <>
          <Separator />
          <div className="px-(--card-spacing)">{actions}</div>
        </>
      )}
      <Separator />
      <Tabs defaultValue="preview" className="gap-0">
        <div className="flex items-center justify-between gap-2 px-(--card-spacing)">
          <TabsList>
            <TabsTrigger value="preview">미리보기</TabsTrigger>
            <TabsTrigger value="source">Markdown</TabsTrigger>
          </TabsList>
          <span className="text-sm text-muted-foreground">
            단어 {page.wordCount.toLocaleString("ko-KR")}개
          </span>
        </div>
        <TabsContent value="preview" className="px-(--card-spacing) pt-4">
          <div className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {page.markdown}
            </ReactMarkdown>
          </div>
        </TabsContent>
        <TabsContent value="source" className="px-(--card-spacing) pt-4">
          <pre
            data-testid="markdown-source"
            className="font-mono text-sm leading-relaxed break-words whitespace-pre-wrap"
          >
            {source}
          </pre>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
