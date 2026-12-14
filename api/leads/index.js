import { supabase } from "../_supabase.js";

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

function cleanError(err) {
  const msg = String(err?.message || err || "Unknown database error");
  if (msg.includes("<!DOCTYPE html") || msg.includes("<html")) {
    return "Supabase returned a 500/522 HTML gateway error (project may be waking up or SUPABASE_URL is misconfigured).";
  }
  return msg;
}

export default async function handler(req, res) {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!supabase) {
    return res.status(500).json({ error: "Supabase env vars missing" });
  }

  try {
    if (req.method === "GET") {
      const showTrash = req.query.trash === "1";

      if (showTrash) {
        try {
          const cutoffIso = new Date(Date.now() - SIXTY_DAYS_MS).toISOString();
          await supabase
            .from("outreach_leads")
            .delete()
            .not("deleted_at", "is", null)
            .lt("deleted_at", cutoffIso);
        } catch {
          // Ignore auto-purge errors if deleted_at isn't ready yet
        }
      }

      let query = supabase
        .from("outreach_leads")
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
      const leads = (data || []).map((row) => {
        const contactedAt = row.contacted_at
          ? new Date(row.contacted_at).getTime()
          : null;
        const followUpDue =
          row.status === "contacted" &&
          contactedAt &&
          now - contactedAt >= 7 * 24 * 60 * 60 * 1000;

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
          id: row.id,
          name: row.name,
          category: row.category,
          phone: row.phone,
          email: row.email,
          website: row.website,
          rating: row.rating,
          reviewsCount: row.reviews_count ?? row.reviewsCount ?? 0,
          severity: row.severity,
          situation: row.situation,
          status: row.status,
          draftSubject: row.draft_subject ?? row.draftSubject,
          draftBody: row.draft_body ?? row.draftBody,
          followUpDue,
          deletedAt: row.deleted_at,
          daysRemaining,
          createdAt: row.created_at,
        };
      });

      return res.status(200).json({ leads });
    }

    if (req.method === "PATCH") {
      const { id, status, restore } = req.body || {};
      if (!id) return res.status(400).json({ error: "Missing lead id" });

      const updates = {};
      if (restore) updates.deleted_at = null;
      if (status) updates.status = status;

      const { error } = await supabase
        .from("outreach_leads")
        .update(updates)
        .eq("id", id);
      if (error) throw error;

      return res.status(200).json({ ok: true });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id || req.body?.id;
      const permanent =
        req.query?.permanent === "1" || req.body?.permanent === true;
      if (!id) return res.status(400).json({ error: "Missing lead id" });

      if (permanent) {
        const { error } = await supabase
          .from("outreach_leads")
          .delete()
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("outreach_leads")
          .update({ deleted_at: new Date().toISOString() })
          .eq("id", id);
        if (error) throw error;
      }

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: cleanError(err) });
  }
}
