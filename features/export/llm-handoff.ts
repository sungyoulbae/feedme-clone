export type LlmService = "chatgpt" | "claude";

export type Handoff =
  | { mode: "prefill"; url: string }
  | { mode: "clipboard"; url: string; text: string };

// Assumed limit for a prefilled chat URL; see the spec's assumptions.
export const MAX_PREFILL_URL_LENGTH = 8000;

const NEW_CHAT_URL: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

export const LLM_SERVICE_NAME: Record<LlmService, string> = {
  chatgpt: "ChatGPT",
  claude: "Claude",
};

export function buildLlmText(prompt: string, markdown: string): string {
  const trimmed = prompt.trim();
  return trimmed ? `${trimmed}\n\n${markdown}` : markdown;
}

export function planHandoff(service: LlmService, text: string): Handoff {
  const prefillUrl = `${NEW_CHAT_URL[service]}?q=${encodeURIComponent(text)}`;
  if (prefillUrl.length <= MAX_PREFILL_URL_LENGTH) return { mode: "prefill", url: prefillUrl };
  return { mode: "clipboard", url: NEW_CHAT_URL[service], text };
}
