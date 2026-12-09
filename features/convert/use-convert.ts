"use client";

import { useCallback, useRef, useState } from "react";

import type { ConvertResult } from "./types";

export type ConvertState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; result: ConvertResult };

export function useConvert() {
  const [state, setState] = useState<ConvertState>({ status: "idle" });
  const pending = useRef<AbortController | null>(null);

  const convert = useCallback(async (url: string) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      const result = (await response.json()) as ConvertResult;
      if (!controller.signal.aborted) setState({ status: "done", result });
    } catch {
      if (!controller.signal.aborted) {
        setState({ status: "done", result: { ok: false, reason: "fetch-failed" } });
      }
    }
  }, []);

  const reset = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setState({ status: "idle" });
  }, []);

  return { state, convert, reset };
}
