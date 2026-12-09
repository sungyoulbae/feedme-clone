export type ExportablePage = {
  url: string;
  title: string;
  author: string;
  markdown: string;
};

export function buildMarkdownDocument(page: ExportablePage): string {
  const source = page.author ? `출처: ${page.url} · 저자: ${page.author}` : `출처: ${page.url}`;
  return `# ${page.title}\n\n${source}\n\n${page.markdown.trim()}\n`;
}

// Characters Windows, macOS, or Linux reject in file names, plus control characters.
const UNSAFE_FILENAME_CHARS = /[\/:*?"<>|\u0000-\u001f]/g;
const MAX_FILENAME_LENGTH = 100;

export function markdownFilename(page: Pick<ExportablePage, "title" | "url">): string {
  const base = page.title
    .replace(UNSAFE_FILENAME_CHARS, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_FILENAME_LENGTH)
    .trim();
  return `${base || new URL(page.url).hostname}.md`;
}
