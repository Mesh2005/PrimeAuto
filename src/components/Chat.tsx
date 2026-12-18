"use client";
import { useEffect, useRef, useState } from "react";
import { SITE, STEPS } from "@/lib/site";

/**
 * The site chat: quick questions with set answers, and typed questions matched by keyword.
 * Nothing leaves the browser. Anything it cannot answer points to an enquiry or WhatsApp.
 */

const ANSWERS = {
  greeting: "Hello! Ask about our services, company number, contact details, or how to buy. Or tap a quick question below.",
  services:
    "We import and export brand new and used vehicles, and supply motor spares, machinery and heavy duty trucks. See the Services page or start an enquiry, and we can also help on WhatsApp.",
  experience: `${SITE.name} has 15+ years of experience in import and export.`,
  contact: `You can reach us on WhatsApp (${SITE.phones[0].label}), call ${SITE.phones.map((p) => p.label).join(" / ")}, email ${SITE.emails.join(" or ")}, or use the enquiry form on this site.`,
  company: `${SITE.dubai.company} has license number ${SITE.dubai.license}.`,
  location: `${SITE.dubai.company} is at ${SITE.dubai.address}. Call ${SITE.phones[0].label} before you visit and our team will be ready for you.`,
  buy: `How to buy: ${STEPS.map((s, i) => `${i + 1}) ${s.title}`).join(" ")}. See How to Buy on the home page for details.`,
  fallback:
    "I can help with services, company number, contact details, and how to buy. For a custom quote, start an enquiry or chat with our team on WhatsApp.",
};
type Topic = keyof typeof ANSWERS;

const QUICK: [label: string, topic: Topic][] = [
  ["Services", "services"],
  ["Experience", "experience"],
  ["Contact", "contact"],
  ["Company number", "company"],
  ["How to buy", "buy"],
];

/** Checked in order, so "company number" is not taken as a phone number. */
const KEYWORDS: [RegExp, Topic][] = [
  [/compan(y|ies)\s*(no|num|reg)|registration|registered|\bpv\s?\d/, "company"],
  [/\bbuy|purchase|\border|process|steps?\b|how (do|can) i (get|import)/, "buy"],
  [/address|located|location|where are you|visit|showroom|office|directions/, "location"],
  [/contact|phone|call|whats\s?app|e-?mail|reach|number|talk/, "contact"],
  [/experience|years|how long|history|since|established/, "experience"],
  [/service|import|export|spare|part|machine|used|vehicle|truck|generator|\bcars?\b|ship/, "services"],
  [/^(hi|hello|hey|hiya|good (morning|afternoon|evening))\b/, "greeting"],
];

const answerFor = (question: string): string => {
  const q = question.toLowerCase().trim();
  return ANSWERS[KEYWORDS.find(([pattern]) => pattern.test(q))?.[1] ?? "fallback"];
};

type Message = { from: "bot" | "you"; text: string };
const WELCOME: Message = { from: "bot", text: `Hi! I’m the ${SITE.name} assistant. Ask about services, contact, or our company details.` };

export function Chat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [draft, setDraft] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) input.current?.focus();
    else if (wasOpen.current) launcher.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, open]);

  const ask = (question: string, answer: string) =>
    setMessages((m) => [...m, { from: "you", text: question }, { from: "bot", text: answer }]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q) return;
    ask(q, answerFor(q));
    setDraft("");
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6">
      {open && (
        <section
          role="dialog"
          aria-label={`${SITE.name} chat`}
          className="chat-panel absolute bottom-[4.5rem] left-0 flex h-[min(33rem,calc(100dvh-7rem))] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl bg-white shadow-2xl shadow-deep/40 ring-1 ring-navy/15"
        >
          <header className="flex items-center justify-between gap-3 bg-navy px-5 py-3.5 text-white">
            <div>
              <h2 className="text-base uppercase leading-tight">{SITE.name} chat</h2>
              <p className="text-xs text-white/75">Usually replies instantly</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="flex size-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-white/15">
              ✕
            </button>
          </header>

          <div ref={log} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-ice p-4">
            {messages.map((m, i) => (
              <p
                key={i}
                className={`w-fit max-w-[85%] whitespace-pre-line rounded-xl px-4 py-3 text-[0.95rem] leading-relaxed ${
                  m.from === "you" ? "ml-auto bg-navy text-white" : "border border-line bg-white text-ink"
                }`}
              >
                {m.text}
              </p>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            {QUICK.map(([label, topic]) => (
              <button
                key={label}
                type="button"
                onClick={() => ask(label, ANSWERS[topic])}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-mid transition-colors hover:border-mid hover:bg-ice"
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-line px-4 py-3">
            <label htmlFor="chat-question" className="sr-only">Ask a question</label>
            <input
              id="chat-question"
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={300}
              autoComplete="off"
              placeholder="Ask a question…"
              className="field min-w-0 flex-1"
            />
            <button type="submit" className="btn bg-cyan px-5 text-deep hover:bg-navy hover:text-white">Send</button>
          </form>

          <a
            href={`https://wa.me/${SITE.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-ice py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-mid transition-colors hover:bg-line"
          >
            Prefer WhatsApp? Chat with the team
          </a>
        </section>
      )}

      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        className="flex size-14 items-center justify-center rounded-full bg-navy text-white shadow-lg shadow-deep/30 transition-colors hover:bg-blue"
      >
        {open ? (
          <span aria-hidden className="text-xl">✕</span>
        ) : (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 5h16v11H9l-5 4z" />
            <path d="M8 9h8M8 12h5" />
          </svg>
        )}
      </button>
    </div>
  );
}
