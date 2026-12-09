import { describe, expect, test } from "vitest";

import { buildLlmText, MAX_PREFILL_URL_LENGTH, planHandoff } from "@/features/export/llm-handoff";

describe("buildLlmText", () => {
  test("프롬프트가 있으면 프롬프트, 빈 줄, Markdown 순서로 붙인다", () => {
    expect(buildLlmText("요약해줘", "# 제목\n\n본문")).toBe("요약해줘\n\n# 제목\n\n본문");
  });

  test("프롬프트가 비어 있으면 Markdown만 넘긴다", () => {
    expect(buildLlmText("", "# 제목")).toBe("# 제목");
    expect(buildLlmText("   ", "# 제목")).toBe("# 제목");
  });
});

describe("planHandoff", () => {
  test("짧은 본문은 ChatGPT 새 대화 입력창을 미리 채운 주소로 연다", () => {
    expect(planHandoff("chatgpt", "요약해줘\n\n# 제목")).toEqual({
      mode: "prefill",
      url: "https://chatgpt.com/?q=%EC%9A%94%EC%95%BD%ED%95%B4%EC%A4%98%0A%0A%23%20%EC%A0%9C%EB%AA%A9",
    });
  });

  test("짧은 본문은 Claude 새 대화 입력창을 미리 채운 주소로 연다", () => {
    expect(planHandoff("claude", "hello world")).toEqual({
      mode: "prefill",
      url: "https://claude.ai/new?q=hello%20world",
    });
  });

  test("주소가 기준 길이를 넘으면 클립보드에 넣을 전체 텍스트와 빈 새 대화 주소를 돌려준다", () => {
    const text = "가".repeat(1000); // 한 글자가 %EA%B0%80 아홉 자로 인코딩된다
    expect(planHandoff("claude", text)).toEqual({
      mode: "clipboard",
      url: "https://claude.ai/new",
      text,
    });
    expect(planHandoff("chatgpt", text)).toEqual({
      mode: "clipboard",
      url: "https://chatgpt.com/",
      text,
    });
  });

  test("기준 길이와 같은 주소까지는 미리 채운다", () => {
    const prefix = "https://claude.ai/new?q=".length;
    const text = "a".repeat(MAX_PREFILL_URL_LENGTH - prefix);
    expect(planHandoff("claude", text).mode).toBe("prefill");
    expect(planHandoff("claude", text + "a").mode).toBe("clipboard");
  });
});
