import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";

import { ThemeToggle, THEME_INIT_SCRIPT } from "@/features/theme";

afterEach(() => {
  document.documentElement.classList.remove("dark");
  localStorage.clear();
});

test("토글을 누르면 라이트와 다크가 바뀌고 고른 값을 기억한다", async () => {
  const user = userEvent.setup();
  render(<ThemeToggle />);
  const toggle = screen.getByRole("button", { name: "다크 모드 전환" });

  await user.click(toggle);
  expect(document.documentElement).toHaveClass("dark");
  expect(localStorage.getItem("theme")).toBe("dark");

  await user.click(toggle);
  expect(document.documentElement).not.toHaveClass("dark");
  expect(localStorage.getItem("theme")).toBe("light");
});

test("새로고침하면 기억한 값을 첫 화면 전에 적용하고, 기억한 값이 없으면 시스템 설정을 따른다", () => {
  const run = (prefersDark: boolean) => {
    window.matchMedia = ((query: string) => ({ matches: prefersDark && query.includes("dark") })) as typeof window.matchMedia;
    document.documentElement.classList.remove("dark");
    new Function(THEME_INIT_SCRIPT)();
    return document.documentElement.classList.contains("dark");
  };

  expect(run(true)).toBe(true);
  expect(run(false)).toBe(false);

  localStorage.setItem("theme", "dark");
  expect(run(false)).toBe(true);
  localStorage.setItem("theme", "light");
  expect(run(true)).toBe(false);
});
