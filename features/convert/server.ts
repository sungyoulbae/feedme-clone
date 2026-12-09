import "server-only";

import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { ConvertResult } from "./types";
import { parseHttpUrl } from "./url";

export type { ConvertResult } from "./types";

const FETCH_TIMEOUT_MS = 15_000;
// Identify the service honestly; sites that refuse it are reported as not fetchable.
const REQUEST_HEADERS = {
  "user-agent": "feedme/0.1 (web page to Markdown converter)",
  accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
};

export async function convertPage(
  rawUrl: string,
  fetchImpl: typeof fetch = fetch
): Promise<ConvertResult> {
  const url = parseHttpUrl(rawUrl);
  if (!url) return { ok: false, reason: "invalid-url" };

  let html: string;
  try {
    const response = await fetchImpl(url, {
      headers: REQUEST_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    // An error page is not the article; converting it would show its text as content.
    if (!response.ok) return { ok: false, reason: "fetch-failed", status: response.status };
    const type = response.headers.get("content-type") ?? "";
    if (!/html/i.test(type)) return { ok: false, reason: "fetch-failed" };
    html = await response.text();
  } catch {
    return { ok: false, reason: "fetch-failed" };
  }

  const { document } = parseHTML(html);
  const result = await Defuddle(document, url.href, { markdown: true });
  const markdown = result.content.trim();
  if (!markdown) return { ok: false, reason: "no-content" };

  return {
    ok: true,
    page: {
      url: url.href,
      title: result.title?.trim() || url.hostname,
      author: result.author?.trim() ?? "",
      site: result.site?.trim() ?? "",
      published: result.published?.trim() ?? "",
      markdown,
      wordCount: result.wordCount ?? 0,
    },
  };
}
