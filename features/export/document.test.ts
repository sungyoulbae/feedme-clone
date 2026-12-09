import { describe, expect, test } from "vitest";

import { buildMarkdownDocument, markdownFilename } from "@/features/export/document";

const page = {
  url: "https://stephango.com/saw",
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  markdown: "When I learned to use a table saw...\n\n## Learning safely",
};

describe("buildMarkdownDocument", () => {
  test("제목, 원문 URL과 저자, 본문 순서로 내보낼 Markdown을 만든다", () => {
    expect(buildMarkdownDocument(page)).toBe(
      "# Use the saw, fear the saw\n\n" +
        "출처: https://stephango.com/saw · 저자: Steph Ango\n\n" +
        "When I learned to use a table saw...\n\n## Learning safely\n"
    );
  });

  test("저자가 없으면 원문 URL만 적는다", () => {
    expect(buildMarkdownDocument({ ...page, author: "" })).toBe(
      "# Use the saw, fear the saw\n\n" +
        "출처: https://stephango.com/saw\n\n" +
        "When I learned to use a table saw...\n\n## Learning safely\n"
    );
  });
});

describe("markdownFilename", () => {
  test("페이지 제목을 .md 파일 이름으로 쓴다", () => {
    expect(markdownFilename(page)).toBe("Use the saw, fear the saw.md");
  });

  test("파일 이름에 쓸 수 없는 문자는 뺀다", () => {
    expect(markdownFilename({ ...page, title: 'A/B 테스트: "왜" 실패할까? <2편>|*' })).toBe(
      "AB 테스트 왜 실패할까 2편.md"
    );
  });

  test("쓸 수 있는 문자가 남지 않으면 도메인을 쓴다", () => {
    expect(markdownFilename({ url: "https://www.example.com/a", title: '???' })).toBe(
      "www.example.com.md"
    );
  });
});
