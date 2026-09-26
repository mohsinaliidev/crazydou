/** Wire format of a chat reply stream: newline-delimited JSON, one event per line. */
export type ChatStreamEvent =
  | { t: "meta"; userMessageId: string | null }
  | { t: "delta"; v: string }
  | { t: "done"; assistantMessageId: string | null }
  | { t: "title"; v: string }
  | { t: "error"; v: string };

export type ChatMode = "fast" | "balanced" | "thorough";
