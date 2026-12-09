"use client";

import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { THEME_STORAGE_KEY } from "./theme";

export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage can be unavailable (private mode); the switch still applies to this visit.
    }
  }

  return (
    <Button variant="ghost" size="icon" aria-label="다크 모드 전환" title="다크 모드 전환" onClick={toggle}>
      {/* Both icons render so server and client markup match; CSS shows the one for the current mode. */}
      <MoonIcon className="dark:hidden" aria-hidden />
      <SunIcon className="hidden dark:block" aria-hidden />
    </Button>
  );
}
