"use client";

import { ArrowUpRightIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { buildMarkdownDocument, markdownFilename, type ExportablePage } from "../document";
import { buildLlmText, LLM_SERVICE_NAME, planHandoff, type LlmService } from "../llm-handoff";

const NO_PROMPT = "none";
const CUSTOM_PROMPT = "custom";
const PRESET_PROMPTS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

function openInNewTab(url: string) {
  window.open(url, "_blank", "noopener");
}

type ExportPanelProps = {
  page: ExportablePage;
  /** Placed before copy and download in the action row. */
  leading?: ReactNode;
  /** Placed at the far end of the action row. */
  trailing?: ReactNode;
};

export function ExportPanel({ page, leading, trailing }: ExportPanelProps) {
  const document = useMemo(() => buildMarkdownDocument(page), [page]);
  const [choice, setChoice] = useState(NO_PROMPT);
  const [customPrompt, setCustomPrompt] = useState("");
  const customRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (choice === CUSTOM_PROMPT) customRef.current?.focus();
  }, [choice]);

  const prompt = choice === CUSTOM_PROMPT ? customPrompt : choice === NO_PROMPT ? "" : choice;

  async function copy() {
    try {
      await navigator.clipboard.writeText(document);
      toast.add({ title: "Markdown을 복사했습니다", type: "success" });
    } catch {
      toast.add({ title: "복사하지 못했습니다", description: "브라우저가 클립보드 접근을 막았습니다.", type: "error" });
    }
  }

  function download() {
    const href = URL.createObjectURL(new Blob([document], { type: "text/markdown;charset=utf-8" }));
    const link = window.document.createElement("a");
    link.href = href;
    link.download = markdownFilename(page);
    link.click();
    // Revoking in the same task cancels the download before the browser reads the blob.
    setTimeout(() => URL.revokeObjectURL(href), 0);
  }

  async function openIn(service: LlmService) {
    const handoff = planHandoff(service, buildLlmText(prompt, document));
    if (handoff.mode === "prefill") {
      openInNewTab(handoff.url);
      return;
    }
    // Too long for the URL: hand the whole text over through the clipboard instead of truncating it.
    try {
      await navigator.clipboard.writeText(handoff.text);
    } catch {
      toast.add({
        title: "클립보드에 복사하지 못했습니다",
        description: "본문이 길어서 주소로 넘길 수 없습니다. 브라우저의 클립보드 권한을 확인해 주세요.",
        type: "error",
      });
      return;
    }
    openInNewTab(handoff.url);
    toast.add({
      title: `${LLM_SERVICE_NAME[service]} 새 탭을 열었습니다`,
      description: `본문이 길어서 ${prompt.trim() ? "프롬프트와 " : ""}Markdown을 클립보드에 복사했습니다. 입력창에 붙여넣으세요.`,
      type: "info",
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {leading}
        <Button variant="outline" size="sm" onClick={copy}>
          <CopyIcon data-icon="inline-start" aria-hidden />
          복사
        </Button>
        <Button variant="outline" size="sm" onClick={download}>
          <DownloadIcon data-icon="inline-start" aria-hidden />
          .md 다운로드
        </Button>
        {trailing && <div className="ml-auto">{trailing}</div>}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">
          프롬프트 <span className="font-normal text-muted-foreground">· 선택하면 본문 앞에 붙여서 엽니다</span>
        </p>
        <ToggleGroup
          aria-label="프롬프트"
          variant="outline"
          size="sm"
          className="flex-wrap"
          value={[choice]}
          onValueChange={(value) => {
            if (value.length > 0) setChoice(value[value.length - 1]);
          }}
        >
          <ToggleGroupItem value={NO_PROMPT}>없음</ToggleGroupItem>
          {PRESET_PROMPTS.map((preset) => (
            <ToggleGroupItem key={preset} value={preset}>
              {preset}
            </ToggleGroupItem>
          ))}
          <ToggleGroupItem value={CUSTOM_PROMPT}>직접 입력</ToggleGroupItem>
        </ToggleGroup>
        {choice === CUSTOM_PROMPT && (
          <Input
            ref={customRef}
            aria-label="직접 입력 프롬프트"
            placeholder="예: 핵심 주장 3개와 반론을 정리해줘"
            value={customPrompt}
            onChange={(event) => setCustomPrompt(event.target.value)}
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex">
        <Button onClick={() => openIn("chatgpt")}>
          ChatGPT로 열기
          <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
        </Button>
        <Button onClick={() => openIn("claude")}>
          Claude로 열기
          <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
