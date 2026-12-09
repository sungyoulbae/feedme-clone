import type { ArticleSnapshot, SavedArticle } from "./types";

export const SAVED_ARTICLE_COLUMNS = "id, url, title, author, site, published, markdown, word_count, saved_at";

export type SavedArticleRow = {
  id: string;
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  markdown: string;
  word_count: number;
  saved_at: string;
};

export function fromRow(row: SavedArticleRow): SavedArticle {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    author: row.author,
    site: row.site,
    published: row.published,
    markdown: row.markdown,
    wordCount: row.word_count,
    savedAt: row.saved_at,
  };
}

export function toRow(snapshot: ArticleSnapshot) {
  return {
    url: snapshot.url,
    title: snapshot.title,
    author: snapshot.author,
    site: snapshot.site,
    published: snapshot.published,
    markdown: snapshot.markdown,
    word_count: snapshot.wordCount,
  };
}
