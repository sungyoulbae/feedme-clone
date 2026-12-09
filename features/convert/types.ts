export type ConvertedPage = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  markdown: string;
  wordCount: number;
};

export type ConvertResult =
  | { ok: true; page: ConvertedPage }
  | { ok: false; reason: "invalid-url" }
  | { ok: false; reason: "fetch-failed"; status?: number }
  | { ok: false; reason: "no-content" };
