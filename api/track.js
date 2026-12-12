import crypto from "crypto";

const REDIS_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redisCommand(commandArgs) {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  const res = await fetch(`${REDIS_URL}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commandArgs),
  });
  const data = await res.json();
  return data.result;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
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
      await redisCommand(["INCR", "portfolio:total_views"]);
      const visitorEntry = JSON.stringify({
        id: crypto.randomUUID(),
        time: now,
        location: `${city}, ${country}`,
        device,
        referrer: payload.referrer || "Direct",
        path: payload.path || "/",
      });
      await redisCommand(["LPUSH", "portfolio:visitors", visitorEntry]);
      await redisCommand(["LTRIM", "portfolio:visitors", "0", "99"]);

      const activityEntry = JSON.stringify({
        id: crypto.randomUUID(),
        time: now,
        kind: "visit",
        label: `New visitor from ${city}, ${country} (${device})`,
      });
      await redisCommand(["LPUSH", "portfolio:activity", activityEntry]);
      await redisCommand(["LTRIM", "portfolio:activity", "0", "149"]);
    } else if (type === "message") {
      const msgEntry = JSON.stringify({
        id: crypto.randomUUID(),
        time: now,
        name: String(payload.name || "Anonymous").slice(0, 100),
        email: String(payload.email || "").slice(0, 120),
        message: String(payload.message || "").slice(0, 2000),
        location: `${city}, ${country}`,
        read: false,
      });
      await redisCommand(["LPUSH", "portfolio:messages", msgEntry]);
      await redisCommand(["LTRIM", "portfolio:messages", "0", "99"]);

      const activityEntry = JSON.stringify({
        id: crypto.randomUUID(),
        time: now,
        kind: "message",
        label: `New message from ${payload.name || "Visitor"} (${payload.email || "no email"})`,
      });
      await redisCommand(["LPUSH", "portfolio:activity", activityEntry]);
      await redisCommand(["LTRIM", "portfolio:activity", "0", "149"]);
    } else if (type === "activity") {
      const activityEntry = JSON.stringify({
        id: crypto.randomUUID(),
        time: now,
        kind: payload.kind || "event",
        label: String(payload.label || "Portfolio interaction").slice(0, 180),
      });
      await redisCommand(["LPUSH", "portfolio:activity", activityEntry]);
      await redisCommand(["LTRIM", "portfolio:activity", "0", "149"]);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Tracking failed" });
  }
}
