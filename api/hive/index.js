import { supabase } from "../_supabase.js";

function isAuthorized(req) {
  const auth = req.headers.authorization || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const pin = req.headers["x-admin-pin"];
  return Boolean(
    bearer ||
    (pin &&
      (pin === process.env.ADMIN_PIN || pin === process.env.ADMIN_SECRET)),
  );
}

export default async function handler(req, res) {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!supabase) {
    return res.status(500).json({ error: "Supabase not configured." });
  }

  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("hive_jobs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(60);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ jobs: data || [] });
  }

  if (req.method === "PATCH") {
    const { id, status, application_pitch } = req.body || {};
    if (!id) return res.status(400).json({ error: "Job ID required." });

    const updates = { updated_at: new Date().toISOString() };
    if (status) {
      updates.status = status;
      if (status === "applied") updates.applied_at = new Date().toISOString();
    }
    if (typeof application_pitch === "string") {
      updates.application_pitch = application_pitch;
    }

    const { error } = await supabase
      .from("hive_jobs")
      .update(updates)
      .eq("id", id);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  if (req.method === "DELETE") {
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ error: "Job ID required." });
    const { error } = await supabase.from("hive_jobs").delete().eq("id", id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
