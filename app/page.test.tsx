import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Home from "@/app/page";

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getClaims: async () => ({ data: null }) } }),
}));
vi.mock("@/features/saved/actions", () => ({ getSavedAt: vi.fn(), saveArticle: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

test("홈 화면은 서비스 제목과 URL 입력을 보여준다", async () => {
  render(await Home({ params: Promise.resolve({}), searchParams: Promise.resolve({}) }));

  expect(
    screen.getByRole("heading", { level: 1, name: "웹 페이지를 LLM에 바로 넘기세요" })
  ).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toBeInTheDocument();
});
