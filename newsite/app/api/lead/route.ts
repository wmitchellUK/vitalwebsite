// Lead capture. Env: RESEND_API_KEY (required to send), LEAD_TO_EMAIL, LEAD_FROM_EMAIL.
const TO = process.env.LEAD_TO_EMAIL ?? "vital@developmentpeak.com";
const FROM = process.env.LEAD_FROM_EMAIL ?? "Vital Website <onboarding@resend.dev>";

// Best-effort per-instance limiter; use a shared store (e.g. Upstash) for real enforcement.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  // Honeypot filled: pretend success so bots move on.
  if (clean(body.website)) return Response.json({ ok: true });

  const lead = {
    name: clean(body.name, 100),
    phone: clean(body.phone, 30),
    email: clean(body.email, 120),
    interest: clean(body.interest, 20),
    city: clean(body.city, 80),
    source: clean(body.source, 120),
  };
  if (!lead.name || !lead.phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY not set; lead not sent");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const html = `<h2>New website lead</h2><ul>${Object.entries(lead)
    .map(([k, v]) => `<li><b>${k}</b>: ${esc(v)}</li>`)
    .join("")}</ul>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], reply_to: lead.email, subject: `New lead: ${lead.name} (${lead.interest})`, html }),
  });
  if (!res.ok) {
    console.error("Resend failed", res.status);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
