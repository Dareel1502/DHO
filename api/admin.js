import crypto from "crypto";
import { supabase } from "./_supabase.js";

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
      if (!supabase) {
        return res.status(500).json({ error: "Supabase not configured." });
      }
      const { error } = await supabase
        .from("portfolio_messages")
        .delete()
        .eq("id", id);

      if (error) return res.status(500).json({ error: error.message });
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

    if (!supabase) {
      return res.status(200).json({
        connected: false,
        totalViews: 0,
        visitors: [],
        messages: [],
        activity: [],
      });
    }

    const [viewsRes, visitorsRes, messagesRes, activityRes] = await Promise.all(
      [
        supabase
          .from("portfolio_visitors")
          .select("*", { count: "exact", head: true }),
        supabase
          .from("portfolio_visitors")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("portfolio_messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("portfolio_activity")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(80),
      ],
    );

    const visitors = (visitorsRes.data || []).map((v) => ({
      ...v,
      time: v.created_at,
    }));

    const messages = (messagesRes.data || []).map((m) => ({
      ...m,
      time: m.created_at,
      repliedAt: m.replied_at,
      lastReply: m.last_reply,
    }));

    const activity = (activityRes.data || []).map((a) => ({
      ...a,
      time: a.created_at,
    }));

    return res.status(200).json({
      connected: true,
      totalViews: viewsRes.count || visitors.length,
      visitors,
      messages,
      activity,
    });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
