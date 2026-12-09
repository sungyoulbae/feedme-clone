import { ThemeToggle } from "@/features/theme";

import { UrlToMarkdownApp } from "./_components/url-to-markdown-app";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pb-16">
      <header className="flex items-center justify-between py-4">
        <p className="flex items-baseline gap-2 font-heading text-lg font-semibold">
          feedme <span className="text-sm font-normal text-muted-foreground">웹 페이지 → Markdown</span>
        </p>
        <ThemeToggle />
      </header>
      <main className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
            웹 페이지를 LLM에 바로 넘기세요
          </h1>
          <p className="text-muted-foreground">URL을 붙여넣으면 본문만 깔끔한 Markdown으로 바꿔 드립니다.</p>
        </div>
        <UrlToMarkdownApp />
      </main>
    </div>
  );
}
