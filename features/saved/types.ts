/** What a save keeps: the converted page exactly as it was at save time. */
export type ArticleSnapshot = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  markdown: string;
  wordCount: number;
};

export type SavedArticle = ArticleSnapshot & {
  id: string;
  savedAt: string;
};

export type SavedArticleSummary = Pick<SavedArticle, "id" | "title" | "site" | "url" | "savedAt">;
