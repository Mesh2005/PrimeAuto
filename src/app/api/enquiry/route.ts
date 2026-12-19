import { compose, readFields, validate } from "@/lib/enquiry";
import { SITE } from "@/lib/site";

/*
 * Emails an enquiry from the website straight to the info@ inbox, through Resend (resend.com).
 * Settings, kept out of the code (set them in the hosting panel's environment variables):
 *   RESEND_API_KEY  the API key from Resend
 *   ENQUIRY_FROM    optional sender, on a domain verified in Resend.
 *                   Defaults to "PrimeLines Auto website <website@primelinesauto.com>".
 *                   Before the domain is verified, use "PrimeLines Auto website <onboarding@resend.dev>".
 *   ENQUIRY_TO      optional inbox that receives enquiries, defaults to info@primelinesauto.com.
 *                   With onboarding@resend.dev it must be the email you signed up to Resend with.
 * website@ only needs to exist as a sender name on the verified domain: it is not a mailbox.
 */

const DEFAULT_FROM = `${SITE.name} website <website@primelinesauto.com>`;

/** A few enquiries per visitor in a short time is plenty; more is a script. Counts are per server instance. */
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  times.push(now);
  recent.set(ip, times);
  if (recent.size > 5000) recent.clear(); // never let the counts grow without end
  return times.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const { RESEND_API_KEY, ENQUIRY_FROM = DEFAULT_FROM, ENQUIRY_TO = SITE.email } = process.env;
  if (!RESEND_API_KEY) return Response.json({ error: "not-configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  // A hidden field people never see or fill in: anything in it came from a bot. Pretend it worked.
  if (body.website) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return Response.json({ error: "too-many" }, { status: 429 });

  const fields = readFields((k) => body[k]);
  const errors = validate(fields);
  if (Object.keys(errors).length) return Response.json({ error: "invalid", errors }, { status: 400 });

  const { subject, text } = compose(fields);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      // Reply goes straight to the visitor.
      body: JSON.stringify({ from: ENQUIRY_FROM, to: [ENQUIRY_TO], reply_to: fields.email, subject, text }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  } catch (err) {
    console.error("Enquiry email failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "send-failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
