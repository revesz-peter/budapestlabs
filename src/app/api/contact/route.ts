import { Resend } from "resend";
import { NextResponse } from "next/server";
import { z } from "zod/v4";

// Keep in sync with `serviceKeys` in components/landing/services.tsx (plus "unsure").
// The select sends "" when nothing is picked.
const interests = ["ai", "software", "automation", "web", "training", "audit", "unsure", ""] as const;

// Line breaks and other control characters would end up in the email subject
const singleLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value.replace(/[\u0000-\u001f\u007f]+/g, " "));

const schema = z.object({
  name: singleLine(200).pipe(z.string().min(1)),
  email: z.email().max(320),
  phone: singleLine(50).optional(),
  business: singleLine(200).optional(),
  interest: z.enum(interests).optional(),
  message: z.string().max(5000).optional(),
  // Honeypot: hidden field, humans leave it empty
  website: z.string().max(200).optional(),
});

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Best-effort rate limit: 5 messages per address per 10 minutes. It lives in memory, so each
// server instance counts on its own; a Vercel Firewall rule on /api/contact is the hard limit.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((time) => now - time >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

const fail = (status: number) => NextResponse.json({ error: "Invalid request" }, { status });

export async function POST(request: Request) {
  // Only our own page may post here: JSON only (a plain cross-site form cannot send it) and a
  // matching Origin when the browser sends one
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return fail(415);
  }
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin) {
    try {
      if (new URL(origin).host !== host) return fail(403);
    } catch {
      return fail(403);
    }
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return fail(400);
  }

  const { name, email, phone, business, interest, message, website } = parsed.data;

  // Bot filled the honeypot: pretend success, send nothing
  if (website) {
    return NextResponse.json({ success: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("contact: RESEND_API_KEY is not set");
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
  const resend = new Resend(apiKey);

  const row = (label: string, value: string) =>
    `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`;

  const { error } = await resend.emails.send({
    from: "Budapest Labs <hello@budapestlabs.com>",
    to: "hello@budapestlabs.com",
    replyTo: email,
    subject: `New inquiry from ${name}${business ? ` (${business})` : ""}`,
    html: [
      "<h2>New contact form submission</h2>",
      row("Name", name),
      row("Email", email),
      phone ? row("Phone", phone) : "",
      business ? row("Business", business) : "",
      interest ? row("Interested in", interest) : "",
      message
        ? `<p><strong>Message:</strong></p><p>${escapeHtml(message).replaceAll("\n", "<br>")}</p>`
        : "",
    ].join("\n"),
  });

  if (error) {
    // the error name and message only: no form content in the logs
    console.error("contact: Resend error", error.name, error.message);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
