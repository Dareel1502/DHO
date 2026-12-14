import { supabase } from "./_supabase.js"; // change to "../_supabase.js" if inside api/hive/index.js

const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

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
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    // Auto-purge jobs deleted more than 60 days ago
    const cutoffIso = new Date(Date.now() - SIXTY_DAYS_MS).toISOString();
    await supabase
      .from("hive_jobs")
      .delete()
      .not("deleted_at", "is", null)
      .lt("deleted_at", cutoffIso);

    if (req.method === "GET") {
      const showTrash = req.query.trash === "1";
      let query = supabase
        .from("hive_jobs")
        .select("*")
        .order("created_at", { ascending: false });

      if (showTrash) {
        query = query.not("deleted_at", "is", null);
      } else {
        query = query.is("deleted_at", null);
      }

      const { data, error } = await query;
      if (error) throw error;

      const now = Date.now();
      const jobs = (data || []).map((row) => {
        const deletedAtMs = row.deleted_at
          ? new Date(row.deleted_at).getTime()
          : null;
        const daysRemaining = deletedAtMs
          ? Math.max(
              0,
              Math.ceil(
                (deletedAtMs + SIXTY_DAYS_MS - now) / (24 * 60 * 60 * 1000),
              ),
            )
          : null;

        return {
          ...row,
          daysRemaining,
        };
      });

      return res.status(200).json({ jobs });
    }

    if (req.method === "PATCH") {
      const { id, status, application_pitch, restore } = req.body || {};
      if (!id) return res.status(400).json({ error: "Missing job id" });

      const updates = { updated_at: new Date().toISOString() };
      if (restore) updates.deleted_at = null;
      if (status) updates.status = status;
      if (application_pitch !== undefined)
        updates.application_pitch = application_pitch;
      if (status === "applied") updates.applied_at = new Date().toISOString();

      const { error } = await supabase
        .from("hive_jobs")
        .update(updates)
        .eq("id", id);
      if (error) throw error;

      return res.status(200).json({ ok: true });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id || req.body?.id;
      const permanent =
        req.query?.permanent === "1" || req.body?.permanent === true;
      if (!id) return res.status(400).json({ error: "Missing job id" });

      if (permanent) {
        const { error } = await supabase
          .from("hive_jobs")
          .delete()
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("hive_jobs")
          .update({
            deleted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", id);
        if (error) throw error;
      }

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
