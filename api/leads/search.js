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
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { query, location, maxResults = 15 } = req.body || {};
  if (!query || !location) {
    return res.status(400).json({ error: "Niche and location are required." });
  }

  const limit = Math.max(1, Math.min(100, Number(maxResults) || 15));
  const apifyToken = process.env.APIFY_API_TOKEN;
  if (!apifyToken) {
    return res
      .status(500)
      .json({ error: "Missing APIFY_API_TOKEN on server." });
  }

  try {
    const host = req.headers.host;
    const protocol = host?.includes("localhost") ? "http" : "https";
    const ingestUrl = `${protocol}://${host}/api/leads/ingest?secret=${encodeURIComponent(
      process.env.ADMIN_SECRET || process.env.ADMIN_PIN,
    )}&limit=${limit}`;

    // Route through Make.com webhook if configured, otherwise directly to Vercel ingest
    const targetWebhook = process.env.MAKE_WEBHOOK_URL || ingestUrl;

    const webhooks = Buffer.from(
      JSON.stringify([
        {
          eventTypes: ["ACTOR.RUN.SUCCEEDED"],
          requestUrl: targetWebhook,
        },
      ]),
    ).toString("base64");

    const apifyRes = await fetch(
      `https://api.apify.com/v2/acts/compass~crawler-google-places/runs?token=${encodeURIComponent(
        apifyToken,
      )}&maxItems=${limit}&webhooks=${webhooks}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchStringsArray: [query],
          locationQuery: location,
          maxCrawledPlacesPerSearch: limit,
          language: "en",
          scrapeEmails: true,
        }),
      },
    );

    const runData = await apifyRes.json();
    if (!apifyRes.ok) {
      return res.status(502).json({
        error: runData?.error?.message || "Failed to start Apify scraper.",
      });
    }

    return res.status(200).json({
      ok: true,
      runId: runData?.data?.id,
      limit,
      message: `Apify scraping strictly up to ${limit} "${query}" leads in ${location}.`,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
