import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false },
      })
    : null;

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12-hour session

function getAdminSecrets() {
  const pin = (process.env.ADMIN_PIN || "").trim();
  const secret = (process.env.ADMIN_SECRET || "").trim();
  if (!pin || !secret) {
    throw new Error(
      "Server misconfiguration: ADMIN_PIN and ADMIN_SECRET must be set.",
    );
  }
  return { pin, secret };
}

export function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPin(candidatePin) {
  const { pin } = getAdminSecrets();
  const normalized = String(candidatePin || "").trim();
  if (!normalized) return false;
  return timingSafeEqualStr(normalized, pin);
}

export function signAdminToken() {
  const { secret } = getAdminSecrets();
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() || !nonce || !sig) {
    return false;
  }

  const { secret } = getAdminSecrets();
  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return timingSafeEqualStr(sig, expectedSig);
}

export function requireAdmin(req, res) {
  try {
    const authHeader = req.headers.authorization || "";
    const bearer = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const headerPin = req.headers["x-admin-pin"];

    if (bearer && verifyAdminToken(bearer)) {
      return true;
    }
    if (headerPin && verifyAdminPin(headerPin)) {
      return true;
    }

    res.status(401).json({ error: "Unauthorized" });
    return false;
  } catch (err) {
    res.status(500).json({ error: err.message });
    return false;
  }
}

export function requireAdminOrCron(req, res) {
  try {
    const { secret } = getAdminSecrets();
    const cronSecret = req.headers["x-cron-secret"];
    if (
      typeof cronSecret === "string" &&
      timingSafeEqualStr(cronSecret, secret)
    ) {
      return true;
    }
    return requireAdmin(req, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
    return false;
  }
}
