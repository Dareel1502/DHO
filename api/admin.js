import crypto from "crypto";

const REDIS_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN_PIN = process.env.ADMIN_PIN || "123456";
const ADMIN_SECRET = process.env.ADMIN_SECRET || "portfolio-admin-secret";

function signToken() {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12-hour session
  const payload = `${exp}`;
  const sig = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return false;
  const [expStr, sig] = token.split(".");
  if (Number(expStr) < Date.now()) return false;
  const expected = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(expStr)
    .digest("hex");
  return sig === expected;
}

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
  if (req.method === "POST") {
    const { pin, action, id } = req.body || {};

    if (action === "login") {
      if (!pin || String(pin).trim() !== String(ADMIN_PIN).trim()) {
        return res.status(401).json({ error: "Invalid Admin Secret PIN." });
      }
      return res.status(200).json({ token: signToken() });
    }

    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    if (!verifyToken(token)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (action === "delete_message" && id) {
      const rawMessages =
        (await redisCommand(["LRANGE", "portfolio:messages", "0", "99"])) || [];
      const filtered = rawMessages.filter((item) => {
        try {
          return JSON.parse(item).id !== id;
        } catch {
          return true;
        }
      });
      await redisCommand(["DEL", "portfolio:messages"]);
      if (filtered.length > 0) {
        await redisCommand(["RPUSH", "portfolio:messages", ...filtered]);
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: "Invalid action" });
  }

  if (req.method === "GET") {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");
    if (!verifyToken(token)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const totalViews =
      Number(await redisCommand(["GET", "portfolio:total_views"])) || 0;
    const rawVisitors =
      (await redisCommand(["LRANGE", "portfolio:visitors", "0", "49"])) || [];
    const rawMessages =
      (await redisCommand(["LRANGE", "portfolio:messages", "0", "49"])) || [];
    const rawActivity =
      (await redisCommand(["LRANGE", "portfolio:activity", "0", "79"])) || [];

    const parseList = (list) =>
      list
        .map((item) => {
          try {
            return JSON.parse(item);
          } catch {
            return null;
          }
        })
        .filter(Boolean);

    return res.status(200).json({
      connected: Boolean(REDIS_URL && REDIS_TOKEN),
      totalViews,
      visitors: parseList(rawVisitors),
      messages: parseList(rawMessages),
      activity: parseList(rawActivity),
    });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
