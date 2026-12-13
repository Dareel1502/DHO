import crypto from "crypto";
import { supabase } from "./_supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!supabase) {
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    const { type, payload = {} } = req.body || {};
    const now = new Date().toISOString();
    const city = req.headers["x-vercel-ip-city"]
      ? decodeURIComponent(req.headers["x-vercel-ip-city"])
      : "Unknown City";
    const country = req.headers["x-vercel-ip-country"] || "Local";
    const ua = req.headers["user-agent"] || "";
    const device = /mobile|android|iphone|ipad/i.test(ua)
      ? "Mobile"
      : "Desktop";

    if (type === "pageview") {
      const { error: vErr } = await supabase.from("portfolio_visitors").insert({
        id: crypto.randomUUID(),
        location: `${city}, ${country}`,
        device,
        referrer: payload.referrer || "Direct",
        path: payload.path || "/",
        created_at: now,
      });
      if (vErr) throw vErr;

      await supabase.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: "visit",
        label: `New visitor from ${city}, ${country} (${device})`,
        created_at: now,
      });
    } else if (type === "message") {
      const { error: mErr } = await supabase.from("portfolio_messages").insert({
        id: crypto.randomUUID(),
        name: String(payload.name || "Anonymous").slice(0, 100),
        email: String(payload.email || "").slice(0, 120),
        message: String(payload.message || "").slice(0, 2000),
        location: `${city}, ${country}`,
        replied: false,
        created_at: now,
      });
      if (mErr) throw mErr;

      await supabase.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: "message",
        label: `New message from ${payload.name || "Visitor"} (${payload.email || "no email"})`,
        created_at: now,
      });
    } else if (type === "activity") {
      const { error: aErr } = await supabase.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: payload.kind || "event",
        label: String(payload.label || "Portfolio interaction").slice(0, 180),
        created_at: now,
      });
      if (aErr) throw aErr;
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Tracking failed" });
  }
}
