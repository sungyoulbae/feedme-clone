import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Toaster } from "@/components/ui/toast";
import { UrlToMarkdownApp } from "@/app/_components/url-to-markdown-app";
import { getSavedAt, saveArticle } from "@/features/saved/actions";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
vi.mock("@/features/saved/actions", () => ({ getSavedAt: vi.fn(), saveArticle: vi.fn() }));

const PAGE = {
  url: "https://stephango.com/saw",
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  site: "Steph Ango",
  published: "2025-10-20T00:00:00+00:00",
  markdown: "Powerful tools can do powerful things.\n\n## Learning safely\n\n- Respect the blade",
  wordCount: 143,
};
const DOCUMENT =
  "# Use the saw, fear the saw\n\n출처: https://stephango.com/saw · 저자: Steph Ango\n\n" +
  PAGE.markdown +
  "\n";

let fetchMock: ReturnType<typeof vi.fn>;
let openMock: ReturnType<typeof vi.fn>;
let writeText: ReturnType<typeof vi.fn>;

function respondWith(body: unknown) {
  fetchMock.mockResolvedValueOnce(Response.json(body));
}

function setup(props: React.ComponentProps<typeof UrlToMarkdownApp> = {}) {
  const user = userEvent.setup();
  // userEvent.setup() installs its own clipboard stub, so the mock goes in after it.
  writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(
    <Toaster>
      <UrlToMarkdownApp {...props} />
    </Toaster>
  );
  const input = screen.getByRole("textbox", { name: "웹 페이지 URL" });
  // "변환 중…" while a URL handed in on first render is converting.
  const convert = screen.getByRole("button", { name: /^변환/ });
  return { user, input, convert };
}

async function convertArticle(page = PAGE, props: React.ComponentProps<typeof UrlToMarkdownApp> = {}) {
  const ctx = setup(props);
  respondWith({ ok: true, page });
  await ctx.user.type(ctx.input, page.url);
  await ctx.user.click(ctx.convert);
  await screen.findByRole("heading", { name: page.title });
  return ctx;
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  openMock = vi.fn();
  vi.stubGlobal("open", openMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(getSavedAt).mockReset();
  vi.mocked(saveArticle).mockReset();
  push.mockReset();
});

describe("입력", () => {
  test("입력이 비어 있으면 변환 버튼이 비활성이고, 입력하면 지우기 버튼이 나타난다", async () => {
    const { user, input, convert } = setup();

    expect(convert).toBeDisabled();
    expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();

    await user.type(input, "https://example.com");

    expect(convert).toBeEnabled();
    expect(screen.getByRole("button", { name: "지우기" })).toBeInTheDocument();
  });

  test("URL 형식이 아니면 오류를 보이고 변환 요청을 보내지 않는다", async () => {
    const { user, input } = setup();

    await user.type(input, "그냥 글자{Enter}");

    expect(await screen.findByText("올바른 URL을 입력해 주세요. 예: https://example.com/article")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("지우기를 누르면 입력과 결과가 사라지고 입력창에 포커스가 간다", async () => {
    const { user, input } = await convertArticle();

    await user.click(screen.getByRole("button", { name: "지우기" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("heading", { name: PAGE.title })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "변환" })).toBeDisabled();
  });
});

describe("변환과 결과 확인", () => {
  test("변환하는 동안 버튼이 '변환 중…'으로 비활성이 되고, 끝나면 머리글과 렌더링된 본문이 보인다", async () => {
    const { user, input, convert } = setup();
    let resolve!: (r: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolve = r)));

    await user.type(input, PAGE.url);
    await user.click(convert);

    expect(screen.getByRole("button", { name: /변환 중/ })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/convert",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ url: PAGE.url }) })
    );

    await act(async () => resolve(Response.json({ ok: true, page: PAGE })));

    expect(await screen.findByRole("heading", { name: PAGE.title })).toBeInTheDocument();
    expect(screen.getByText("Steph Ango", { selector: "[data-meta=author]" })).toBeInTheDocument();
    expect(screen.getByText("2025년 10월 20일")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "stephango.com/saw" })).toHaveAttribute("href", PAGE.url);
    expect(screen.getByRole("heading", { level: 2, name: "Learning safely" })).toBeInTheDocument();
    expect(screen.getByText("단어 143개")).toBeInTheDocument();
  });

  test("Markdown 탭에서 내보낼 Markdown 원문을 볼 수 있다", async () => {
    const { user } = await convertArticle();

    await user.click(screen.getByRole("tab", { name: "Markdown" }));

    expect(screen.getByTestId("markdown-source").textContent).toBe(DOCUMENT);
  });

  test("값이 없는 메타 정보는 머리글에서 빠진다", async () => {
    await convertArticle({ ...PAGE, author: "", site: "", published: "" });

    const header = screen.getByRole("heading", { name: PAGE.title }).parentElement!;
    expect(within(header).queryByText("·")).not.toBeInTheDocument();
    expect(within(header).getByRole("link", { name: "stephango.com/saw" })).toBeInTheDocument();
  });

  test("사이트가 막으면 가져올 수 없다는 오류와 HTTP 상태를 보여 준다", async () => {
    const { user, input, convert } = setup();
    respondWith({ ok: false, reason: "fetch-failed", status: 403 });

    await user.type(input, "https://news.hada.io/topic?id=1");
    await user.click(convert);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("이 페이지를 가져올 수 없습니다");
    expect(alert).toHaveTextContent("HTTP 403");
  });

  test("본문이 없으면 안내를 보이고 내보내기 버튼은 나타나지 않는다", async () => {
    const { user, input, convert } = setup();
    respondWith({ ok: false, reason: "no-content" });

    await user.type(input, "https://app.example.com/dashboard");
    await user.click(convert);

    expect(await screen.findByText("본문을 찾지 못했습니다")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /복사/ })).not.toBeInTheDocument();
  });
});

describe("내보내기", () => {
  test("복사를 누르면 내보낼 Markdown이 클립보드에 들어가고 토스트가 보인다", async () => {
    const { user } = await convertArticle();

    await user.click(screen.getByRole("button", { name: "복사" }));

    expect(writeText).toHaveBeenCalledWith(DOCUMENT);
    expect(await screen.findByText("Markdown을 복사했습니다")).toBeInTheDocument();
  });

  test(".md 다운로드는 제목으로 된 파일 이름으로 내보낼 Markdown을 저장한다", async () => {
    const { user } = await convertArticle();
    const created: Blob[] = [];
    vi.stubGlobal("URL", Object.assign(URL, {
      createObjectURL: vi.fn((b: Blob) => (created.push(b), "blob:md")),
      revokeObjectURL: vi.fn(),
    }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe("Use the saw, fear the saw.md");
    });

    await user.click(screen.getByRole("button", { name: ".md 다운로드" }));

    expect(click).toHaveBeenCalled();
    expect(await created[0].text()).toBe(DOCUMENT);
    click.mockRestore();
  });

  test("프롬프트는 처음에 '없음'이고, '직접 입력'을 고르면 입력창이 나타나 포커스를 받는다", async () => {
    const { user } = await convertArticle();

    expect(screen.getByRole("button", { name: "없음", pressed: true })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "직접 입력 프롬프트" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "직접 입력" }));
    expect(screen.getByRole("textbox", { name: "직접 입력 프롬프트" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "요약해줘" }));
    expect(screen.queryByRole("textbox", { name: "직접 입력 프롬프트" })).not.toBeInTheDocument();
  });

  test("짧은 본문은 프롬프트를 앞에 붙여 미리 채운 새 대화를 연다", async () => {
    const { user } = await convertArticle();

    await user.click(screen.getByRole("button", { name: "한국어로 번역해줘" }));
    await user.click(screen.getByRole("button", { name: "Claude로 열기" }));

    expect(openMock).toHaveBeenCalledWith(
      "https://claude.ai/new?q=" + encodeURIComponent("한국어로 번역해줘\n\n" + DOCUMENT),
      "_blank",
      "noopener"
    );
    expect(writeText).not.toHaveBeenCalled();
  });

  test("직접 입력한 프롬프트를 붙여 ChatGPT를 연다", async () => {
    const { user } = await convertArticle();

    await user.click(screen.getByRole("button", { name: "직접 입력" }));
    await user.type(screen.getByRole("textbox", { name: "직접 입력 프롬프트" }), "핵심만 3줄로");
    await user.click(screen.getByRole("button", { name: "ChatGPT로 열기" }));

    expect(openMock).toHaveBeenCalledWith(
      "https://chatgpt.com/?q=" + encodeURIComponent("핵심만 3줄로\n\n" + DOCUMENT),
      "_blank",
      "noopener"
    );
  });

  test("긴 본문은 프롬프트와 Markdown을 클립보드에 넣고 빈 새 대화를 열어 붙여넣기를 안내한다", async () => {
    const long = { ...PAGE, markdown: "가".repeat(2000) };
    const { user } = await convertArticle(long);

    await user.click(screen.getByRole("button", { name: "요약해줘" }));
    await user.click(screen.getByRole("button", { name: "ChatGPT로 열기" }));

    await waitFor(() => expect(openMock).toHaveBeenCalledWith("https://chatgpt.com/", "_blank", "noopener"));
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^요약해줘\n\n# Use the saw/));
    expect(await screen.findByText(/입력창에 붙여넣으세요/)).toBeInTheDocument();
  });
});

describe("저장", () => {
  const SNAPSHOT = PAGE;

  test("로그인 상태에서 처음 저장하면 변환 결과 그대로 저장하고 '저장됨'으로 바뀌며 알림에 저장한 글 보기가 있다", async () => {
    vi.mocked(getSavedAt).mockResolvedValue(null);
    vi.mocked(saveArticle).mockResolvedValue({ ok: true, replaced: false });
    const { user } = await convertArticle(PAGE, { signedIn: true });

    const save = await screen.findByRole("button", { name: "저장" });
    await waitFor(() => expect(save).toBeEnabled());
    await user.click(save);

    expect(saveArticle).toHaveBeenCalledWith(SNAPSHOT);
    expect(await screen.findByRole("button", { name: "저장됨" })).toBeDisabled();
    expect(await screen.findByText("저장했습니다")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "저장한 글 보기" }));
    expect(push).toHaveBeenCalledWith("/saved");
  });

  test("연달아 눌러도 한 번만 저장한다", async () => {
    vi.mocked(getSavedAt).mockResolvedValue(null);
    vi.mocked(saveArticle).mockResolvedValue({ ok: true, replaced: false });
    const { user } = await convertArticle(PAGE, { signedIn: true });

    const save = await screen.findByRole("button", { name: "저장" });
    await waitFor(() => expect(save).toBeEnabled());
    await user.dblClick(save);

    await screen.findByRole("button", { name: "저장됨" });
    expect(saveArticle).toHaveBeenCalledTimes(1);
  });

  test("이미 저장한 URL이면 '다시 저장'과 저장 시각 안내가 보이고, 다시 저장하면 바꿨다고 알린다", async () => {
    vi.mocked(getSavedAt).mockResolvedValue("2026-12-02T11:31:00Z");
    vi.mocked(saveArticle).mockResolvedValue({ ok: true, replaced: true });
    const { user } = await convertArticle(PAGE, { signedIn: true });

    const resave = await screen.findByRole("button", { name: "다시 저장" });
    expect(getSavedAt).toHaveBeenCalledWith(PAGE.url);
    expect(
      screen.getByText("2026년 12월 2일 오후 8:31에 저장한 글입니다. 다시 저장하면 지금 변환한 내용으로 바뀝니다.")
    ).toBeInTheDocument();

    await user.click(resave);
    expect(await screen.findByText("저장한 글을 지금 내용으로 바꿨습니다")).toBeInTheDocument();
  });

  test("로그아웃 상태에서 저장을 누르면 같은 URL로 돌아오는 로그인 화면으로 간다", async () => {
    const { user } = await convertArticle(PAGE, { signedIn: false });

    await user.click(screen.getByRole("button", { name: "저장" }));

    expect(saveArticle).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/auth/login?next=" + encodeURIComponent("/?url=" + encodeURIComponent(PAGE.url)));
  });

  test("돌아올 URL이 주어지면 그 URL을 입력창에 넣고 바로 변환한다. 저장은 하지 않는다", async () => {
    vi.mocked(getSavedAt).mockResolvedValue(null);
    respondWith({ ok: true, page: PAGE });
    setup({ signedIn: true, initialUrl: PAGE.url });

    expect(await screen.findByRole("heading", { name: PAGE.title })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toHaveValue(PAGE.url);
    expect(await screen.findByRole("button", { name: "저장" })).toBeInTheDocument();
    expect(saveArticle).not.toHaveBeenCalled();
  });

  test("변환에 실패하면 저장 버튼이 없다", async () => {
    const { user, input, convert } = setup({ signedIn: true });
    respondWith({ ok: false, reason: "no-content" });

    await user.type(input, "https://app.example.com");
    await user.click(convert);

    await screen.findByRole("status");
    expect(screen.queryByRole("button", { name: /저장/ })).not.toBeInTheDocument();
  });
});
