import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("홈 화면은 서비스 제목, URL 입력, 다크 모드 토글을 한 화면에 보여준다", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "웹 페이지를 LLM에 바로 넘기세요" })
  ).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "다크 모드 전환" })).toBeInTheDocument();
});
