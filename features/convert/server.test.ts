// @vitest-environment node
import { describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { convertPage } from "@/features/convert/server";

const ARTICLE_HTML = `<!doctype html><html><head>
<title>Use the saw, fear the saw</title>
<meta name="author" content="Steph Ango">
<meta property="og:site_name" content="Steph Ango">
</head><body>
<nav><a href="/">Home</a><a href="/about">About</a></nav>
<article>
<h1>Use the saw, fear the saw</h1>
<p>When I learned to use a table saw, my teacher impressed upon me that the machine wants to cut fingers. Fear the saw, and respect what it can do.</p>
<p>Powerful tools can do powerful things. If you want to make handmade wooden furniture you must cut wood, and you must do it carefully every single time.</p>
<h2>Learning safely</h2>
<p>There are table saws that will stop at the touch of a finger, but the real safety comes from the habits you build while using the tool.</p>
</article>
<footer>© 2025</footer>
</body></html>`;

function htmlResponse(body: string, init: ResponseInit = {}) {
  return new Response(body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
    ...init,
  });
}

describe("convertPage", () => {
  test("글 페이지를 받아 제목·저자·사이트와 본문 Markdown을 돌려준다", async () => {
    const fetchImpl = vi.fn(async () => htmlResponse(ARTICLE_HTML));

    const result = await convertPage("https://stephango.com/saw", fetchImpl);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.page.url).toBe("https://stephango.com/saw");
    expect(result.page.title).toBe("Use the saw, fear the saw");
    expect(result.page.author).toBe("Steph Ango");
    expect(result.page.markdown).toContain("## Learning safely");
    expect(result.page.markdown).toContain("Powerful tools can do powerful things.");
    expect(result.page.markdown).not.toContain("About");
    expect(result.page.wordCount).toBeGreaterThan(30);
  });

  test("URL 형식이 아니면 요청하지 않고 invalid-url을 돌려준다", async () => {
    const fetchImpl = vi.fn();

    for (const bad of ["", "그냥 글자", "ftp://example.com/file", "example"]) {
      expect(await convertPage(bad, fetchImpl)).toEqual({ ok: false, reason: "invalid-url" });
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  test("사이트가 오류 상태로 응답하면 오류 페이지를 변환하지 않고 상태 코드를 돌려준다", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("Forbidden\n\n서비스 보호를 위해 이 요청을 제한했습니다.", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8" },
      })
    );

    expect(await convertPage("https://news.hada.io/topic?id=1", fetchImpl)).toEqual({
      ok: false,
      reason: "fetch-failed",
      status: 403,
    });
  });

  test("요청 자체가 실패하면 fetch-failed를 돌려준다", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });

    expect(await convertPage("https://no-such-host.invalid/", fetchImpl)).toEqual({
      ok: false,
      reason: "fetch-failed",
    });
  });

  test("페이지는 받았지만 본문이 비어 있으면 no-content를 돌려준다", async () => {
    const fetchImpl = vi.fn(async () =>
      htmlResponse('<!doctype html><html><head><title>App</title></head><body><div id="root"></div><script src="/app.js"></script></body></html>')
    );

    expect(await convertPage("https://app.example.com/dashboard", fetchImpl)).toEqual({
      ok: false,
      reason: "no-content",
    });
  });

  test("제목이 없으면 도메인을 제목으로 쓴다", async () => {
    const html = ARTICLE_HTML.replace(/<title>.*?<\/title>/, "").replace(/<h1>.*?<\/h1>/, "");
    const fetchImpl = vi.fn(async () => htmlResponse(html));

    const result = await convertPage("https://www.stephango.com/saw", fetchImpl);

    expect(result.ok && result.page.title).toBe("www.stephango.com");
  });
});
