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

function mapLeadRow(row) {
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    website: row.website,
    phone: row.phone,
    email: row.email,
    address: row.address,
    googleMapsUrl: row.google_maps_url,
    severity: row.severity,
    situation: row.situation,
    draftSubject: row.draft_subject,
    draftBody: row.draft_body,
    status: row.status,
    lastContactedAt: row.last_contacted_at,
    lastEmailSubject: row.last_email_subject,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    followUpDue:
      row.status === "contacted" &&
      row.last_contacted_at &&
      now - new Date(row.last_contacted_at).getTime() >= sevenDaysMs,
  };
}

export default async function handler(req, res) {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!supabase) {
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("outreach_leads")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;
      return res.status(200).json({ leads: (data || []).map(mapLeadRow) });
    }

    if (req.method === "PATCH") {
      const { id, status, draftSubject, draftBody, notes } = req.body || {};
      const updates = { updated_at: new Date().toISOString() };
      if (status !== undefined) updates.status = status;
      if (draftSubject !== undefined) updates.draft_subject = draftSubject;
      if (draftBody !== undefined) updates.draft_body = draftBody;
      if (notes !== undefined) updates.notes = notes;

      const { error } = await supabase
        .from("outreach_leads")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    if (req.method === "DELETE") {
      const { id } = req.body || {};
      const { error } = await supabase
        .from("outreach_leads")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
