const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const LEADS_KEY = "outreach:leads";

async function redisCommand(command) {
  const res = await fetch(`${KV_URL}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  return res.json();
}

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

  try {
    if (req.method === "GET") {
      const data = await redisCommand(["GET", LEADS_KEY]);
      const leads = data?.result ? JSON.parse(data.result) : [];
      // Flag any 'contacted' lead older than 7 days as follow-up due
      const now = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      const hydrated = leads.map((lead) => ({
        ...lead,
        followUpDue:
          lead.status === "contacted" &&
          lead.lastContactedAt &&
          now - new Date(lead.lastContactedAt).getTime() >= sevenDaysMs,
      }));
      return res.status(200).json({ leads: hydrated });
    }

    if (req.method === "PATCH") {
      const { id, status, draftSubject, draftBody, notes } = req.body || {};
      const data = await redisCommand(["GET", LEADS_KEY]);
      const leads = data?.result ? JSON.parse(data.result) : [];

      const updated = leads.map((lead) =>
        lead.id === id
          ? {
              ...lead,
              ...(status ? { status } : {}),
              ...(draftSubject !== undefined ? { draftSubject } : {}),
              ...(draftBody !== undefined ? { draftBody } : {}),
              ...(notes !== undefined ? { notes } : {}),
              updatedAt: new Date().toISOString(),
            }
          : lead,
      );

      await redisCommand(["SET", LEADS_KEY, JSON.stringify(updated)]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === "DELETE") {
      const { id } = req.body || {};
      const data = await redisCommand(["GET", LEADS_KEY]);
      const leads = data?.result ? JSON.parse(data.result) : [];
      const filtered = leads.filter((l) => l.id !== id);
      await redisCommand(["SET", LEADS_KEY, JSON.stringify(filtered)]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
