/** Limits shared by the chat window and its server route. */
export type ChatMessage = { role: "user" | "assistant"; content: string };

export const MAX_QUESTION = 1000;
const MAX_REPLY = 6000;
const MAX_HISTORY = 16;

/** Keeps the recent part of a conversation, starting on a visitor's message. */
export function recent(messages: ChatMessage[]): ChatMessage[] {
  const tail = messages.slice(-MAX_HISTORY + 1);
  const start = tail.findIndex((m) => m.role === "user");
  return start < 0 ? [] : tail.slice(start);
}

/** Checks an untrusted request body. Returns null if it is not a valid conversation. */
export function parseMessages(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_HISTORY) return null;
  const messages: ChatMessage[] = [];
  for (const m of list) {
    if (m?.role !== "user" && m?.role !== "assistant") return null;
    if (typeof m.content !== "string" || !m.content.trim()) return null;
    if (m.content.length > (m.role === "user" ? MAX_QUESTION : MAX_REPLY)) return null;
    messages.push({ role: m.role, content: m.content });
  }
  return messages[0].role === "user" && messages[messages.length - 1].role === "user" ? messages : null;
}
