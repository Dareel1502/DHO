import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const IGNORED_DOMAINS = [
  "example.com",
  "sentry.io",
  "wixpress.com",
  "squarespace.com",
  "wordpress.com",
  "godaddy.com",
  "googleapis.com",
  "gstatic.com",
  "schema.org",
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "youtube.com",
];

function pickBestEmail(candidates = []) {
  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const clean = raw
      .trim()
      .toLowerCase()
      .replace(/^mailto:/, "")
      .split("?")[0];
    if (!clean.includes("@")) continue;
    const domain = clean.split("@")[1] || "";
    if (
      clean.endsWith(".png") ||
      clean.endsWith(".jpg") ||
      clean.endsWith(".jpeg") ||
      clean.endsWith(".webp") ||
      clean.endsWith(".svg") ||
      clean.endsWith(".gif") ||
      IGNORED_DOMAINS.some((bad) => domain.includes(bad))
    ) {
      continue;
    }
    return clean;
  }
  return "";
}

async function fetchEmailsFromUrl(targetUrl) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return [];

    const rawHtml = (await res.text()).slice(0, 160000);
    const normalizedText = rawHtml
      .replace(/\s*\[at\]\s*|\s*\(at\)\s*/gi, "@")
      .replace(/\s*\[dot\]\s*|\s*\(dot\)\s*/gi, ".");

    return normalizedText.match(EMAIL_REGEX) || [];
  } catch {
    return [];
  }
}

async function scrapeWebsiteEmail(websiteUrl) {
  if (!websiteUrl) return "";
  try {
    const normalized = websiteUrl.startsWith("http")
      ? websiteUrl
      : `https://${websiteUrl}`;
    const parsed = new URL(normalized);
    const origin = parsed.origin;

    const urlsToCheck = Array.from(
      new Set([
        normalized,
        origin,
        `${origin}/contact`,
        `${origin}/contact-us`,
      ]),
    );

    const results = await Promise.all(urlsToCheck.map(fetchEmailsFromUrl));
    return pickBestEmail(results.flat());
  } catch {
    return "";
  }
}

function classifyLead(item) {
  const hasWebsite = Boolean(item.website && item.website.trim());
  const reviews = Number(item.reviewsCount || 0);
  const rating = Number(item.totalScore || item.rating || 0);

  if (!hasWebsite && reviews >= 10) {
    return {
      severity: "CRITICAL",
      situation: `No website found despite ${reviews} Google reviews (${rating || "N/A"}★) — losing high-intent local search traffic.`,
    };
  }
  if (!hasWebsite) {
    return {
      severity: "HIGH",
      situation: "No business website listed on Google Maps profile.",
    };
  }
  if (
    item.website.includes("facebook.com") ||
    item.website.includes("instagram.com") ||
    item.website.startsWith("http://")
  ) {
    return {
      severity: "HIGH",
      situation:
        "Using social profile or non-HTTPS link instead of a dedicated high-converting website.",
    };
  }
  return {
    severity: "MEDIUM",
    situation:
      "Active website present — strong candidate for conversion funnel, speed, or AI booking upgrade.",
  };
}

function buildDraftEmail(name, category, situation) {
  const cleanName = name || "there";
  const niche = category || "local service";
  return {
    subject: `Quick idea for ${cleanName}'s online leads`,
    body: `Hi ${cleanName} team,\n\nI came across your ${niche} profile on Google and noticed: ${situation}\n\nI build fast, high-converting websites and automated SMS/booking systems for ${niche} businesses so more local searches turn into booked jobs.\n\nWould you be open to a quick 2-minute mockup idea for ${cleanName}?\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`,
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expectedSecret = (process.env.APIFY_WEBHOOK_SECRET || "").trim();
  if (expectedSecret && req.query.secret !== expectedSecret) {
    return res.status(401).json({ error: "Invalid webhook secret" });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    const body = req.body || {};
    const apifyToken = (process.env.APIFY_API_TOKEN || "").trim();
    const datasetId =
      body?.resource?.defaultDatasetId || body?.defaultDatasetId;
    const hardLimit = Math.min(Math.max(1, Number(req.query.limit) || 15), 50);

    let rawItems = [];
    if (datasetId && apifyToken) {
      const dsRes = await fetch(
        `https://api.apify.com/v2/datasets/${encodeURIComponent(
          datasetId,
        )}/items?token=${encodeURIComponent(apifyToken)}&limit=${hardLimit}`,
      );
      const dsJson = await dsRes.json();
      rawItems = Array.isArray(dsJson) ? dsJson.slice(0, hardLimit) : [];
    } else if (Array.isArray(body.items)) {
      rawItems = body.items.slice(0, hardLimit);
    }

    if (rawItems.length === 0) {
      return res.status(200).json({ ok: true, inserted: 0 });
    }

    const { data: existing } = await supabase
      .from("outreach_leads")
      .select("name, phone");
    const existingKeys = new Set(
      (existing || []).map(
        (r) =>
          `${(r.name || "").toLowerCase()}::${(r.phone || "").toLowerCase()}`,
      ),
    );

    const rowsToInsert = [];

    for (const item of rawItems) {
      const name = (item.title || item.name || "").trim();
      if (!name) continue;

      const phone = (item.phone || item.phoneUnformatted || "").trim();
      const dedupeKey = `${name.toLowerCase()}::${phone.toLowerCase()}`;
      if (existingKeys.has(dedupeKey)) continue;
      existingKeys.add(dedupeKey);

      const website = (item.website || "").trim();
      const category = (
        item.categoryName ||
        (Array.isArray(item.categories) ? item.categories[0] : "") ||
        "Local Business"
      ).trim();

      const apifyEmails = [
        ...(Array.isArray(item.emails) ? item.emails : []),
        ...(Array.isArray(item.contactDetails?.emails)
          ? item.contactDetails.emails
          : []),
        item.email,
        item.contactEmail,
      ];
      let email = pickBestEmail(apifyEmails);

      if (!email && website) {
        email = await scrapeWebsiteEmail(website);
      }

      const { severity, situation } = classifyLead(item);
      const draft = buildDraftEmail(name, category, situation);

      rowsToInsert.push({
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name,
        category,
        phone,
        email,
        website,
        rating: Number(item.totalScore || item.rating || 0) || null,
        reviews_count: Number(item.reviewsCount || 0),
        severity,
        situation,
        status: "new",
        draft_subject: draft.subject,
        draft_body: draft.body,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    if (rowsToInsert.length > 0) {
      const { error } = await supabase
        .from("outreach_leads")
        .insert(rowsToInsert);
      if (error) throw error;
    }

    return res.status(200).json({
      ok: true,
      inserted: rowsToInsert.length,
      withEmail: rowsToInsert.filter((r) => Boolean(r.email)).length,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
