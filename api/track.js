import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { supabase as serviceSupabase } from "./_supabase.js";

const ALLOWED_TYPES = new Set(["pageview", "message", "activity"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ipHits = new Map();
const WINDOW_MS = 60_000;
const MAX_EVENTS_PER_MIN = 25;

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_EVENTS_PER_MIN) return true;
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function cleanText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLen);
}

function getTelemetryClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  // Prefer restricted anon key with INSERT-only RLS policies when configured
  const anonKey =
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (url && anonKey) {
    return createClient(url, anonKey, { auth: { persistSession: false } });
  }
  return serviceSupabase;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientIp =
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: "Too many requests." });
  }

  const { type, payload } = req.body || {};
  if (
    !ALLOWED_TYPES.has(type) ||
    typeof payload !== "object" ||
    payload === null
  ) {
    return res.status(400).json({ error: "Invalid tracking event." });
  }

  const db = getTelemetryClient();
  if (!db) {
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    const now = new Date().toISOString();
    let decodedCity = "Unknown City";
    if (req.headers["x-vercel-ip-city"]) {
      try {
        decodedCity = decodeURIComponent(req.headers["x-vercel-ip-city"]);
      } catch {
        decodedCity = req.headers["x-vercel-ip-city"];
      }
    }
    const city = cleanText(decodedCity, 60) || "Unknown City";
    const country = cleanText(
      req.headers["x-vercel-ip-country"] || "Local",
      40,
    );
    const ua = req.headers["user-agent"] || "";
    const device = /mobile|android|iphone|ipad/i.test(ua)
      ? "Mobile"
      : "Desktop";

    if (type === "pageview") {
      const path = cleanText(payload.path || "/", 120) || "/";
      if (!path.startsWith("/")) {
        return res.status(400).json({ error: "Invalid path." });
      }
      const referrer = cleanText(payload.referrer || "Direct", 200) || "Direct";

      const { error: vErr } = await db.from("portfolio_visitors").insert({
        id: crypto.randomUUID(),
        location: `${city}, ${country}`,
        device,
        referrer,
        path,
        created_at: now,
      });
      if (vErr) throw vErr;

      await db.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: "visit",
        label: `New visitor from ${city}, ${country} (${device})`,
        created_at: now,
      });
    } else if (type === "message") {
      const name = cleanText(payload.name || "", 100);
      const email = cleanText(payload.email || "", 120).toLowerCase();
      const message = cleanText(payload.message || "", 2000);

      if (!name || !EMAIL_RE.test(email) || message.length < 3) {
        return res
          .status(400)
          .json({ error: "Valid name, email, and message are required." });
      }

      const { error: mErr } = await db.from("portfolio_messages").insert({
        id: crypto.randomUUID(),
        name,
        email,
        message,
        location: `${city}, ${country}`,
        replied: false,
        created_at: now,
      });
      if (mErr) throw mErr;

      await db.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: "message",
        label: `New message from ${name} (${email})`,
        created_at: now,
      });
    } else if (type === "activity") {
      const kind = cleanText(payload.kind || "event", 30) || "event";
      const label = cleanText(payload.label || "", 180);
      if (!label) {
        return res.status(400).json({ error: "Activity label required." });
      }

      const { error: aErr } = await db.from("portfolio_activity").insert({
        id: crypto.randomUUID(),
        event_type: kind,
        label,
        created_at: now,
      });
      if (aErr) throw aErr;
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Tracking failed" });
  }
}
