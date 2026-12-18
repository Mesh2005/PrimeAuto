"use client";
import { useEffect, useRef, useState } from "react";
import { MAX_QUESTION, recent, type ChatMessage } from "@/lib/chat";
import { SITE, STEPS } from "@/lib/site";
import { ChatText } from "./ChatText";
import { WhatsAppIcon } from "./WhatsAppIcon";

/** Suggested questions with ready answers, so they appear at once. Anything typed goes to the AI. */
const STARTERS: Record<string, string> = {
  "Help me choose a family car": "Happy to help. Tell me:\n- How many people usually travel\n- Your budget\n- Mostly town driving or long trips\n- Brand new or registered (used)",
  "How does importing a car work?": `${STEPS.map((s) => `- **${s.title}:** ${s.body}`).join("\n")}\n\nWhich car do you have in mind?`,
  "I need a spare part": "Our team sources motor spares. Which vehicle is it for (make, model and year), and which part do you need?\n\nIf you have the details ready, you can also [open an enquiry](/enquire?interest=spares).",
  "Can you export to my country?": "We export from Dubai to Africa, the Middle East, Asia, Europe and South America. For anywhere else, our team will confirm. Which country is it, and what would you like to send there?",
};

const PROBLEMS = {
  busy: "The assistant is busy right now. Try again later, or ask our team now.",
  region: "AI chat isn’t available in your country yet. Our team is happy to help on WhatsApp.",
  unavailable: "The assistant can’t reply right now. Try again, or ask our team directly.",
};

export function Chat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const request = useRef<AbortController | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const pinned = useRef(true); // follow new text unless the visitor has scrolled up to read
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) input.current?.focus();
    else if (wasOpen.current) launcher.current?.focus();
    wasOpen.current = open;
  }, [open]);
  useEffect(() => {
    if (pinned.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, problem, open]);
  useEffect(() => () => request.current?.abort(), []);

  async function run(history: ChatMessage[]) {
    const controller = new AbortController();
    request.current = controller;
    pinned.current = true;
    setMessages(history);
    setProblem(null);
    setBusy(true);
    let reply = "";
    const show = () => setMessages([...history, { role: "assistant", content: reply }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: recent(history) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        setProblem(res.status === 429 ? "busy" : res.status === 451 ? "region" : "unavailable");
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply += value;
        show();
      }
    } catch {
      // A reply cut off half-way could mislead, so it is removed and the visitor can retry.
      if (!controller.signal.aborted) {
        setMessages(history);
        setProblem("unavailable");
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function ask(text: string) {
    const question = text.trim().slice(0, MAX_QUESTION);
    if (!question || busy) return;
    setDraft("");
    // After a failure the unanswered question is still last, so the new one replaces it.
    const answered = messages[messages.length - 1]?.role === "user" ? messages.slice(0, -1) : messages;
    void run([...answered, { role: "user", content: question }]);
    input.current?.focus();
  }

  function restart() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setProblem(null);
    setMessages([]);
    input.current?.focus();
  }

  // Step aside when the window would cover the page: always on a phone, and for the enquiry form.
  const onNavigate = (href: string) => { if (href.startsWith("/enquire") || window.matchMedia("(max-width: 639px)").matches) setOpen(false); };
  const waiting = busy && messages[messages.length - 1]?.role === "user";
  const lastQuestion = messages.findLast((m) => m.role === "user")?.content ?? "";

  if (!open)
    return (
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        style={{ viewTransitionName: "assistant" }}
        className="btn fixed bottom-21 right-4 z-30 h-14 rounded-full bg-cyan px-4 text-deep shadow-lg shadow-deep/30 hover:bg-white sm:bottom-24 sm:right-6 sm:px-5"
      >
        <ChatIcon className="size-6" />
        <span className="max-sm:sr-only">Ask AI</span>
      </button>
    );

  return (
    <section
      role="dialog"
      aria-label="PrimeLines Auto AI assistant"
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      style={{ viewTransitionName: "assistant" }}
      className="chat-panel fixed inset-x-2 bottom-2 z-40 flex h-[min(40rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl shadow-deep/40 ring-1 ring-navy/10 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(40rem,calc(100dvh-7rem))] sm:w-100"
    >
      <header className="flex items-center gap-1 bg-navy py-3 pl-5 pr-2 text-white">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg">PrimeLines Auto AI</h2>
          <p className="text-sm leading-snug text-white/75">Answers are written by AI</p>
        </div>
        {messages.length > 0 && <button type="button" onClick={restart} className="min-h-11 rounded-md px-2 text-sm font-semibold text-white/85 hover:text-white hover:underline">Start again</button>}
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="flex size-11 items-center justify-center rounded-md hover:bg-white/10">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 4l12 12M16 4L4 16" /></svg>
        </button>
      </header>

      <div
        ref={log}
        data-lenis-prevent
        tabIndex={0}
        role="log"
        aria-label="Conversation"
        aria-busy={busy}
        onScroll={(e) => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }}
        className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-mist p-4 leading-normal"
      >
        <Bubble role="assistant">Hello! Tell me what you are looking for, in your own words and any language. I can explain how we work, help you choose, and fill in an enquiry for you.</Bubble>
        {messages.length === 0 && (
          <div className="flex flex-col items-start gap-2">
            {Object.entries(STARTERS).map(([s, answer]) => (
              <button key={s} type="button" onClick={() => { setMessages([{ role: "user", content: s }, { role: "assistant", content: answer }]); input.current?.focus(); }} className="min-h-11 rounded-full border border-mid bg-white px-4 text-left font-medium text-blue transition-colors hover:bg-ice">{s}</button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role}>
            {m.role === "user" ? <p className="whitespace-pre-line">{m.content}</p> : <ChatText text={m.content} onNavigate={onNavigate} />}
          </Bubble>
        ))}
        {waiting && (
          <Bubble role="assistant">
            <span className="chat-dots" aria-hidden><i /><i /><i /></span>
            <span className="sr-only">Writing a reply</span>
          </Bubble>
        )}
        {problem && (
          <div role="alert" className="rounded-xl border border-line bg-white p-4">
            <p>{PROBLEMS[problem]}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(lastQuestion)}`} target="_blank" rel="noopener noreferrer" className="btn min-h-11 bg-navy px-4 py-2 text-white hover:bg-blue"><WhatsAppIcon className="size-5" />Ask on WhatsApp</a>
              {problem !== "region" && <button type="button" onClick={() => void run(messages)} className="btn min-h-11 border border-navy px-4 py-2 text-navy hover:bg-ice">Try again</button>}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <label htmlFor="chat-input" className="sr-only">Your message</label>
          <textarea
            id="chat-input"
            ref={input}
            rows={1}
            data-lenis-prevent
            value={draft}
            maxLength={MAX_QUESTION}
            placeholder="Ask anything"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); }
            }}
            className="field max-h-32 flex-1 resize-none field-sizing-content"
          />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-navy text-white transition-colors hover:bg-blue disabled:bg-line disabled:text-muted">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">AI can make mistakes, so our team confirms prices and stock. Google may read messages and use them to improve its products. Please don’t share personal details.</p>
      </form>
    </section>
  );
}

function Bubble({ role, children }: { role: ChatMessage["role"]; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div className={`max-w-[88%] break-words rounded-2xl px-4 py-2.5 ${mine ? "self-end rounded-br-sm bg-blue text-white" : "self-start rounded-bl-sm bg-white text-ink shadow-sm shadow-navy/10"}`}>
      <span className="sr-only">{mine ? "You: " : "Assistant: "}</span>
      {children}
    </div>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 12.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.15-2.900-.43L4.500 20.500l1.100-3.700C4.600 15.600 4 14.100 4 12.500 4 8.900 7.600 6 12 6" />
      <path d="M18 2.500l.9 2.600 2.600.9-2.600.9L18 9.500l-.9-2.600-2.600-.9 2.600-.9z" fill="currentColor" strokeWidth="1" />
    </svg>
  );
}
