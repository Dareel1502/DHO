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

  const apifyToken = (process.env.APIFY_API_TOKEN || "").trim();
  if (!apifyToken) {
    return res.status(500).json({
      error: "APIFY_API_TOKEN is missing in Vercel environment variables.",
    });
  }

  try {
    const { query, location, maxResults = 15 } = req.body || {};
    if (!query?.trim() || !location?.trim()) {
      return res
        .status(400)
        .json({ error: "Both niche query and location are required." });
    }

    // Strict hard cap between 5 and 50 to prevent Apify over-fetching
    const cappedLimit = Math.min(Math.max(5, Number(maxResults) || 15), 50);

    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const proto = req.headers["x-forwarded-proto"] || "https";
    const webhookSecret = (process.env.APIFY_WEBHOOK_SECRET || "").trim();
    const webhookUrl = `${proto}://${host}/api/leads/ingest?limit=${cappedLimit}${
      webhookSecret ? `&secret=${encodeURIComponent(webhookSecret)}` : ""
    }`;

    const webhooksPayload = [
      {
        eventTypes: ["ACTOR.RUN.SUCCEEDED"],
        requestUrl: webhookUrl,
      },
    ];

    const encodedWebhooks = Buffer.from(
      JSON.stringify(webhooksPayload),
      "utf-8",
    ).toString("base64");

    const actorRes = await fetch(
      `https://api.apify.com/v2/acts/compass~crawler-google-places/runs?token=${encodeURIComponent(
        apifyToken,
      )}&webhooks=${encodeURIComponent(encodedWebhooks)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchStringsArray: [query.trim()],
          locationQuery: location.trim(),
          maxCrawledPlacesPerSearch: cappedLimit,
          maxCrawledPlaces: cappedLimit,
          language: "en",
          // Crawl business websites so emails & social contacts are extracted
          scrapeContacts: true,
          maxPagesPerSite: 2,
          scrapeReviewsPersonalData: false,
          maxReviews: 0,
          maxImages: 0,
        }),
      },
    );

    const runJson = await actorRes.json();
    if (!actorRes.ok) {
      throw new Error(
        runJson?.error?.message || "Failed to trigger Apify Google Maps run.",
      );
    }

    return res.status(200).json({
      ok: true,
      runId: runJson?.data?.id,
      cappedLimit,
      message: `Apify started scraping up to ${cappedLimit} "${query.trim()}" businesses in ${location.trim()} (including website contact emails). Results will appear automatically in ~35 seconds.`,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
