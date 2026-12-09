import { UrlToMarkdownApp } from "./_components/url-to-markdown-app";

export default function Home() {
  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">
          웹 페이지를 LLM에 바로 넘기세요
        </h1>
        <p className="text-muted-foreground">URL을 붙여넣으면 본문만 깔끔한 Markdown으로 바꿔 드립니다.</p>
      </div>
      <UrlToMarkdownApp />
    </main>
  );
}
