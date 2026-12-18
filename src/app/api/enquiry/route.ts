import nodemailer from "nodemailer";
import { compose, readFields, validate } from "@/lib/enquiry";
import { SITE } from "@/lib/site";

/*
 * Emails an enquiry from the website straight to the info@ mailbox.
 * The site signs in to that mailbox over SMTP with these settings, kept out of the code:
 *   SMTP_USER  the mailbox address, e.g. info@primelinesauto.com
 *   SMTP_PASS  its password
 *   SMTP_HOST  optional, defaults to Hostinger's smtp.hostinger.com
 *   SMTP_PORT  optional, defaults to 465 (SSL)
 */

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
  const { SMTP_USER, SMTP_PASS, SMTP_HOST = "smtp.hostinger.com", SMTP_PORT = "465" } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return Response.json({ error: "not-configured" }, { status: 503 });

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
  const port = Number(SMTP_PORT);
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  try {
    await transport.sendMail({
      from: { name: `${SITE.name} website`, address: SMTP_USER },
      to: SITE.email,
      // Reply goes straight to the visitor when they gave an email.
      ...(fields.email && { replyTo: { name: fields.name, address: fields.email } }),
      subject,
      text,
    });
  } catch (err) {
    console.error("Enquiry email failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "send-failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
