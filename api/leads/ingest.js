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

async function analyzeAndDraftLead(place) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const hasWebsite = Boolean(place.website && place.website.trim());
  const reviews = Number(place.reviewsCount || place.totalScore || 0);

  // Rule-based baseline severity
  let severity =
    !hasWebsite && reviews >= 15 ? "CRITICAL" : !hasWebsite ? "HIGH" : "MEDIUM";
  let situation = !hasWebsite
    ? `Active business (${reviews} reviews) with NO website — losing high-intent local search traffic.`
    : `Has website (${place.website}) — opportunity for modern conversion-focused redesign & multi-city local SEO.`;

  let draftSubject = !hasWebsite
    ? `Quick question about ${place.title}'s online presence`
    : `Idea to turn more ${place.city || "local"} searches into booked jobs for ${place.title}`;

  let draftBody = `Hi ${place.title} team,\n\nI came across your profile on Google (${reviews} reviews — great reputation!). I noticed ${
    !hasWebsite
      ? "you don't currently have a website linked, which means local customers searching on Google are likely clicking competitors first."
      : "your current website has room to convert more mobile visitors into direct quote requests."
  }\n\nI build fast, lead-capturing websites and automated follow-up systems specifically for local service businesses. Would you be open to a quick 5-minute look at a mockup I put together for ${place.title}?\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`;

  if (!apiKey) return { severity, situation, draftSubject, draftBody };

  try {
    const prompt = `You are a B2B web engineering & local SEO strategist writing for Daryl Hans Ocao (portfolio: https://portfolio-darylhs.vercel.app).
Analyze this Google Maps business lead and return ONLY valid JSON (no markdown fences):
{
  "severity": "CRITICAL" | "HIGH" | "MEDIUM",
  "situation": "1 concise sentence explaining the exact website/SEO gap and urgency",
  "draftSubject": "short, natural non-spammy subject line",
  "draftBody": "concise 3-paragraph personalized cold email (under 130 words) referencing their reviews/category/website status and offering a quick custom site preview"
}

Lead Data:
- Business Name: ${place.title}
- Category: ${place.categoryName || place.category || "Local Business"}
- City/Address: ${place.address || place.city || "Local area"}
- Rating: ${place.totalScore || "N/A"} (${reviews} reviews)
- Website: ${hasWebsite ? place.website : "NONE"}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey,
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      },
    );
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
      severity: parsed.severity || severity,
      situation: parsed.situation || situation,
      draftSubject: parsed.draftSubject || draftSubject,
      draftBody: parsed.draftBody || draftBody,
    };
  } catch {
    return { severity, situation, draftSubject, draftBody };
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = req.query.secret || req.headers["x-admin-pin"];
  if (secret !== process.env.ADMIN_SECRET && secret !== process.env.ADMIN_PIN) {
    return res.status(401).json({ error: "Invalid ingest secret" });
  }

  try {
    let items = Array.isArray(req.body)
      ? req.body
      : req.body?.items || req.body?.leads || [];

    // If triggered directly by Apify's ACTOR.RUN.SUCCEEDED webhook, fetch the dataset items
    if (items.length === 0 && req.body?.resource?.defaultDatasetId) {
      const dsId = req.body.resource.defaultDatasetId;
      const dsRes = await fetch(
        `https://api.apify.com/v2/datasets/${dsId}/items?token=${encodeURIComponent(
          process.env.APIFY_API_TOKEN || "",
        )}`,
      );
      items = await dsRes.json();
    }

    // Filter for growing businesses (at least 3 reviews) that either lack a website or have an upgradable one
    const qualified = (Array.isArray(items) ? items : [])
      .filter((p) => p?.title && Number(p.reviewsCount || 0) >= 3)
      .slice(0, 15);

    const existingData = await redisCommand(["GET", LEADS_KEY]);
    const existingLeads = existingData?.result
      ? JSON.parse(existingData.result)
      : [];
    const existingNames = new Set(
      existingLeads.map((l) => l.name.toLowerCase()),
    );

    const newLeads = [];
    for (const place of qualified) {
      if (existingNames.has(place.title.toLowerCase())) continue;

      const aiAudit = await analyzeAndDraftLead(place);
      const email =
        (Array.isArray(place.emails) && place.emails[0]) || place.email || "";

      newLeads.push({
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: place.title,
        category: place.categoryName || place.category || "Local Business",
        address: place.address || "",
        phone: place.phone || "",
        email,
        website: place.website || "",
        rating: place.totalScore || null,
        reviewsCount: Number(place.reviewsCount || 0),
        googleMapsUrl: place.url || "",
        severity: aiAudit.severity,
        situation: aiAudit.situation,
        draftSubject: aiAudit.draftSubject,
        draftBody: aiAudit.draftBody,
        status: "new", // new | contacted | followed_up | replied | won
        createdAt: new Date().toISOString(),
        lastContactedAt: null,
      });
    }

    const merged = [...newLeads, ...existingLeads].slice(0, 200);
    await redisCommand(["SET", LEADS_KEY, JSON.stringify(merged)]);

    return res.status(200).json({ ok: true, added: newLeads.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
