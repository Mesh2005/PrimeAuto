import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { ASSISTANT_PROMPT } from "@/lib/assistant";
import { parseMessages, type ChatMessage } from "@/lib/chat";

export const maxDuration = 60;

/**
 * Both have a free tier with separate limits. The quickest goes first; the next starts if it fails
 * or is slow, and whichever speaks first is used. Larger free models were overloaded too often.
 */
const ATTEMPTS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const PATIENCE_MS = [600, 2_500]; // how long to wait before also starting the second and third
const TIMEOUT_MS = 15_000; // all attempts together must fit inside maxDuration

/**
 * Google's terms allow only paid use for visitors in the EEA, Switzerland and the UK.
 * Set GEMINI_PAID=true once billing is on for the key's Google project.
 */
const PAID_ONLY = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));
/** Places missing from Google's list of available regions. */
const UNAVAILABLE = new Set("CN HK MO RU BY IR KP CU MM AF".split(" "));

const MAX_BODY = 80_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 20;

/** Counts per running server copy, so it slows abuse down rather than stopping it completely. */
const visits = new Map<string, { count: number; resets: number }>();

function overLimit(ip: string) {
  const now = Date.now();
  if (visits.size > 5000) for (const [key, v] of visits) if (v.resets < now) visits.delete(key);
  const seen = visits.get(ip);
  if (!seen || seen.resets < now) {
    visits.set(ip, { count: 1, resets: now + WINDOW_MS });
    return false;
  }
  seen.count += 1;
  return seen.count > MAX_PER_WINDOW;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

let client: GoogleGenAI | undefined;

const LATIN_ONLY = "(Website note: this message is typed in English letters. If it is English, reply in English. If it is Sinhala or Tamil typed in English letters, such as \"mata van ekak ona\", reply in that same language typed in English letters, not in English and not in Sinhala or Tamil script. Do not mention this note.)";

type Reply = { model: string; first: string; next: () => Promise<string | null>; stop: () => void };

/** Starts a reply and waits for its first words, so a failure can still be reported properly. */
async function startReply(model: string, messages: ChatMessage[], stop: AbortController): Promise<Reply> {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  // The quick model tends to answer Sinhala typed in English letters with Sinhala script.
  const latin = !/[^\P{L}\p{Script=Latin}]/u.test(messages[messages.length - 1].content);
  const stream = await client.models.generateContentStream({
    model,
    contents: messages.map((m, i) => ({
      role: m.role === "user" ? "user" : "model",
      parts: latin && i === messages.length - 1 ? [{ text: m.content }, { text: LATIN_ONLY }] : [{ text: m.content }],
    })),
    config: {
      systemInstruction: ASSISTANT_PROMPT,
      maxOutputTokens: 4000, // includes the model's thinking
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // MINIMAL is faster but makes mistakes in Sinhala and Tamil
      abortSignal: stop.signal,
      httpOptions: { timeout: TIMEOUT_MS, retryOptions: { attempts: 1 } },
    },
  });
  const next = async (): Promise<string | null> => {
    for (;;) {
      const { value, done } = await stream.next();
      if (done) return null;
      if (value.text) return value.text;
    }
  };
  const first = await next();
  if (first === null) throw new Error("empty reply");
  return { model, first, next, stop: () => stop.abort() };
}

/** Resolves with the first reply to begin, or with the errors if every attempt failed. */
function quickestReply(messages: ChatMessage[], signal: AbortSignal): Promise<Reply | unknown[]> {
  return new Promise((resolve) => {
    const running = new Set<AbortController>();
    const errors: unknown[] = [];
    let started = 0;
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (result: Reply | unknown[]) => {
      settled = true;
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      for (const other of running) other.abort();
      resolve(result);
    };
    const cancel = () => finish(errors);

    const launch = () => {
      clearTimeout(timer);
      if (settled || started === ATTEMPTS.length) return;
      const model = ATTEMPTS[started++];
      const stop = new AbortController();
      running.add(stop);
      if (started < ATTEMPTS.length) timer = setTimeout(launch, PATIENCE_MS[started - 1]);
      startReply(model, messages, stop).then(
        (reply) => {
          running.delete(stop);
          if (settled) stop.abort();
          else finish(reply);
        },
        (error) => {
          running.delete(stop);
          if (settled) return;
          logFailure(model, error);
          errors.push(error);
          if (started < ATTEMPTS.length) launch();
          else if (running.size === 0) finish(errors);
        }
      );
    };

    signal.addEventListener("abort", cancel);
    if (signal.aborted) cancel();
    else launch();
  });
}

export async function POST(request: Request) {
  // Browsers always send this header, and it stops other websites using the chat.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, "forbidden");

  // Vercel adds the visitor's country. Checked first, so nothing is sent to Google.
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  if (UNAVAILABLE.has(country) || (PAID_ONLY.has(country) && process.env.GEMINI_PAID !== "true")) return fail(451, "region");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "too_long");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid");
  }
  const messages = parseMessages(body);
  if (!messages) return fail(400, "invalid");
  if (overLimit(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return fail(429, "busy");
  if (!process.env.GEMINI_API_KEY) {
    console.error("Chat: GEMINI_API_KEY is not set.");
    return fail(503, "unavailable");
  }

  const reply = await quickestReply(messages, request.signal);
  if (Array.isArray(reply)) {
    if (request.signal.aborted) return fail(499, "cancelled");
    return reply.some((e) => e instanceof ApiError && e.status === 429) ? fail(429, "busy") : fail(503, "unavailable");
  }

  request.signal.addEventListener("abort", reply.stop);
  const encoder = new TextEncoder();
  let opened = false;
  return new Response(
    new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const text = opened ? await reply.next() : reply.first;
          opened = true;
          if (text === null) controller.close();
          else controller.enqueue(encoder.encode(text));
        } catch (error) {
          if (!request.signal.aborted) logFailure(reply.model, error);
          controller.error(error);
        }
      },
      cancel: reply.stop,
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
  );
}

/** Logs the cause for the site owner without logging what the visitor wrote. */
function logFailure(model: string, error: unknown) {
  const cause = error instanceof ApiError ? `error ${error.status}${error.status === 429 ? " (free limit reached)" : ""}` : error instanceof Error ? `${error.name} ${error.message.slice(0, 80)}` : "unknown error";
  console.error(`Chat: ${model} ${cause}`);
}
