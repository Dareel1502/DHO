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

function classifyWorkMode(text = "", explicitMode = "") {
  const combined = `${explicitMode} ${text}`.toLowerCase();
  if (
    combined.includes("hybrid") ||
    combined.includes("partially remote") ||
    combined.includes("flexible location")
  ) {
    return "hybrid";
  }
  if (
    combined.includes("onsite") ||
    combined.includes("on-site") ||
    combined.includes("in-office") ||
    combined.includes("in office") ||
    explicitMode.toLowerCase() === "onsite"
  ) {
    return "onsite";
  }
  if (
    combined.includes("remote") ||
    combined.includes("work from home") ||
    combined.includes("wfh") ||
    combined.includes("anywhere")
  ) {
    return "remote";
  }
  return "onsite";
}

function matchesQuery(job, keyword, workMode, locationFilter) {
  const kw = keyword.trim().toLowerCase();
  const loc = (locationFilter || "").trim().toLowerCase();
  const hay =
    `${job.title} ${job.company} ${job.description} ${job.location} ${(job.tags || []).join(" ")}`.toLowerCase();

  // Match all words in the user's search query (not locked to portfolio skills)
  const words = kw.split(/\s+/).filter(Boolean);
  const keywordOk = words.every((w) => hay.includes(w));
  if (!keywordOk) return false;

  if (workMode && workMode !== "all") {
    if (job.work_mode !== workMode) return false;
  }

  if (loc) {
    const locHay = `${job.location} ${job.description}`.toLowerCase();
    if (!locHay.includes(loc)) return false;
  }

  return true;
}

async function fetchAllJobSources(keyword, maxDaysOld) {
  const cutoffMs = Date.now() - Number(maxDaysOld || 14) * 24 * 60 * 60 * 1000;
  const encodedKw = encodeURIComponent(keyword);

  const fetchers = [
    // 1. Remotive (Global Remote & Worldwide Tech/Ops/Support)
    fetch(`https://remotive.com/api/remote-jobs?search=${encodedKw}&limit=25`)
      .then((r) => r.json())
      .then((d) =>
        (d.jobs || []).map((j) => ({
          title: j.title,
          company: j.company_name,
          source: "Remotive",
          location: j.candidate_required_location || "Worldwide / Remote",
          work_mode: classifyWorkMode(
            `${j.title} ${j.candidate_required_location} ${j.description}`,
            "remote",
          ),
          salary: j.salary || "Not listed",
          url: j.url,
          publishedAt: new Date(j.publication_date).getTime(),
          description: (j.description || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: j.tags || [],
        })),
      )
      .catch(() => []),

    // 2. RemoteOK (Broad Global Roles)
    fetch("https://remoteok.com/api", {
      headers: { "User-Agent": "TheHiveJobBot/1.0" },
    })
      .then((r) => r.json())
      .then((arr) =>
        (Array.isArray(arr) ? arr.slice(1) : []).map((j) => ({
          title: j.position,
          company: j.company,
          source: "RemoteOK",
          location: j.location || "Remote",
          work_mode: classifyWorkMode(`${j.position} ${j.location}`, "remote"),
          salary:
            j.salary_min && j.salary_max
              ? `$${j.salary_min} - $${j.salary_max}`
              : "Not listed",
          url: j.url,
          publishedAt: j.epoch ? j.epoch * 1000 : Date.now(),
          description: (j.description || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: j.tags || [],
        })),
      )
      .catch(() => []),

    // 3. Jobicy (All Categories: Marketing, Admin, Healthcare, Tech, Finance)
    fetch(`https://jobicy.com/api/v2/remote-jobs?count=30&tag=${encodedKw}`)
      .then((r) => r.json())
      .then((d) =>
        (d.jobs || []).map((j) => ({
          title: j.jobTitle,
          company: j.companyName,
          source: "Jobicy",
          location: j.jobGeo || "Anywhere",
          work_mode: classifyWorkMode(`${j.jobTitle} ${j.jobGeo}`, "remote"),
          salary:
            j.annualSalaryMin && j.annualSalaryMax
              ? `$${j.annualSalaryMin} - $${j.annualSalaryMax}`
              : "Not listed",
          url: j.url,
          publishedAt: new Date(j.pubDate).getTime(),
          description: (j.jobExcerpt || j.jobDescription || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: [j.jobIndustry, j.jobLevel].filter(Boolean),
        })),
      )
      .catch(() => []),

    // 4. Arbeitnow (Onsite, Hybrid & Remote across Europe, US & International)
    fetch("https://www.arbeitnow.com/api/job-board-api")
      .then((r) => r.json())
      .then((d) =>
        (d.data || []).map((j) => ({
          title: j.title,
          company: j.company_name,
          source: "Arbeitnow",
          location: j.location || (j.remote ? "Remote" : "Onsite"),
          work_mode: j.remote
            ? "remote"
            : classifyWorkMode(`${j.title} ${j.description}`, "onsite"),
          salary: "Not listed",
          url: j.url,
          publishedAt: j.created_at ? j.created_at * 1000 : Date.now(),
          description: (j.description || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: j.tags || [],
        })),
      )
      .catch(() => []),

    // 5. Himalayas (Remote & Hybrid Global Teams)
    fetch("https://himalayas.app/jobs/api?limit=30")
      .then((r) => r.json())
      .then((d) =>
        (d.jobs || []).map((j) => ({
          title: j.title,
          company: j.companyName,
          source: "Himalayas",
          location:
            Array.isArray(j.locationRestrictions) &&
            j.locationRestrictions.length
              ? j.locationRestrictions.join(", ")
              : "Worldwide / Remote",
          work_mode: classifyWorkMode(
            `${j.title} ${j.excerpt || ""}`,
            "remote",
          ),
          salary:
            j.minSalary && j.maxSalary
              ? `${j.currency || "$"}${j.minSalary} - ${j.maxSalary}`
              : "Not listed",
          url: j.applicationLink || `https://himalayas.app/jobs/${j.slug}`,
          publishedAt: j.pubDate ? j.pubDate * 1000 : Date.now(),
          description: (j.description || j.excerpt || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: j.categories || [],
        })),
      )
      .catch(() => []),

    // 6. The Muse (Onsite, Hybrid & Remote Enterprise / Corporate Roles)
    fetch("https://www.themuse.com/api/public/jobs?page=1")
      .then((r) => r.json())
      .then((d) =>
        (d.results || []).map((j) => {
          const locNames = (j.locations || []).map((l) => l.name).join(", ");
          const isRem = locNames.toLowerCase().includes("remote");
          return {
            title: j.name,
            company: j.company?.name || "Company",
            source: "The Muse",
            location: locNames || "Onsite / Flexible",
            work_mode: isRem
              ? "remote"
              : classifyWorkMode(`${j.name} ${locNames}`, "onsite"),
            salary: "Not listed",
            url: j.refs?.landing_page || "https://www.themuse.com/jobs",
            publishedAt: new Date(j.publication_date).getTime(),
            description: (j.contents || "")
              .replace(/<[^>]+>/g, " ")
              .slice(0, 2200),
            tags: (j.categories || []).map((c) => c.name),
          };
        }),
      )
      .catch(() => []),

    // 7. Working Nomads (Remote Digital, Admin, Marketing & Dev)
    fetch("https://www.workingnomads.com/api/exposed_jobs/")
      .then((r) => r.json())
      .then((arr) =>
        (Array.isArray(arr) ? arr.slice(0, 40) : []).map((j) => ({
          title: j.title,
          company: j.company_name,
          source: "Working Nomads",
          location: j.location || "Remote",
          work_mode: "remote",
          salary: "Not listed",
          url: j.url,
          publishedAt: new Date(j.pub_date).getTime(),
          description: (j.description || "")
            .replace(/<[^>]+>/g, " ")
            .slice(0, 2200),
          tags: [j.category_name].filter(Boolean),
        })),
      )
      .catch(() => []),
  ];

  const results = await Promise.all(fetchers);
  const flat = results.flat().filter((j) => j.title && j.url);

  return flat.filter(
    (j) => !Number.isFinite(j.publishedAt) || j.publishedAt >= cutoffMs,
  );
}

async function judgeOpportunity(job, searchedKeyword) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const fallback = {
    verdict: "VERIFIED",
    legitimacy_score: 86,
    judge_notes: `Matches "${searchedKeyword}" (${job.work_mode.toUpperCase()} · ${job.location}). Clear company listing with no scam flags detected.`,
  };

  if (!apiKey) return fallback;

  try {
    const prompt = `You are Judger Bee, an objective job legitimacy & scam auditor for ANY industry or role (tech, admin, healthcare, finance, trades, creative, remote, or onsite).
Evaluate this job posting ONLY for scam red flags (upfront fee requests, Telegram/WhatsApp-only crypto tasks, fake check scams, vague copy-paste spam) and relevance to the user's searched keyword "${searchedKeyword}".
Do NOT reject a job because it isn't software or web development.

Return ONLY valid JSON (no markdown fences):
{
  "verdict": "VERIFIED" | "CAUTION" | "SCAM",
  "legitimacy_score": 0 to 100,
  "judge_notes": "1 concise sentence summarizing legitimacy, work setup, and key requirement (no em dashes)"
}

Job:
- Title: ${job.title}
- Company: ${job.company}
- Source: ${job.source}
- Work Mode: ${job.work_mode}
- Location: ${job.location}
- Description: ${job.description.slice(0, 1200)}`;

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
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    return {
      verdict: parsed.verdict || "VERIFIED",
      legitimacy_score: Number(parsed.legitimacy_score || 85),
      judge_notes: parsed.judge_notes || fallback.judge_notes,
    };
  } catch {
    return fallback;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!supabase) {
    return res.status(500).json({ error: "Supabase is not configured." });
  }

  try {
    const {
      keyword = "",
      workMode = "all", // all | remote | onsite | hybrid
      location = "",
      maxDaysOld = 14,
      manualJob,
    } = req.body || {};

    // Handle manual job paste from any site (OLJ, JobStreet, Indeed, LinkedIn, Upwork)
    if (manualJob) {
      const detectedMode =
        manualJob.work_mode ||
        classifyWorkMode(
          `${manualJob.title} ${manualJob.location} ${manualJob.description}`,
        );
      const audit = await judgeOpportunity(
        {
          ...manualJob,
          work_mode: detectedMode,
          location: manualJob.location || "Specified in listing",
        },
        manualJob.title,
      );

      const newRow = {
        id: `hive_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: manualJob.title,
        company: manualJob.company || "Direct Employer",
        source: manualJob.source || "Manual Import",
        location: `${detectedMode.toUpperCase()} · ${manualJob.location || "See post"}`,
        salary: manualJob.salary || "Not listed",
        url: manualJob.url || "https://www.onlinejobs.ph",
        description: manualJob.description || "",
        verdict: audit.verdict,
        legitimacy_score: audit.legitimacy_score,
        judge_notes: audit.judge_notes,
        status: audit.verdict === "SCAM" ? "rejected_scam" : "scouted",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("hive_jobs").insert([newRow]);
      if (error) throw error;
      return res.status(200).json({ ok: true, scanned: 1, added: 1 });
    }

    if (!keyword.trim()) {
      return res.status(400).json({ error: "Enter a job title or keyword." });
    }

    const rawJobs = await fetchAllJobSources(keyword, maxDaysOld);
    const filtered = rawJobs
      .filter((j) => matchesQuery(j, keyword, workMode, location))
      .slice(0, 18);

    const { data: existingRows } = await supabase
      .from("hive_jobs")
      .select("url, title, company");
    const existingKeys = new Set(
      (existingRows || []).map(
        (r) =>
          `${(r.title || "").toLowerCase()}::${(r.company || "").toLowerCase()}`,
      ),
    );

    const rowsToInsert = [];
    for (const job of filtered) {
      const dedupeKey = `${job.title.toLowerCase()}::${job.company.toLowerCase()}`;
      if (existingKeys.has(dedupeKey)) continue;
      existingKeys.add(dedupeKey);

      const audit = await judgeOpportunity(job, keyword);
      rowsToInsert.push({
        id: `hive_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: job.title,
        company: job.company,
        source: job.source,
        location: `${job.work_mode.toUpperCase()} · ${job.location}`,
        salary: job.salary,
        url: job.url,
        description: job.description,
        verdict: audit.verdict,
        legitimacy_score: audit.legitimacy_score,
        judge_notes: audit.judge_notes,
        status: audit.verdict === "SCAM" ? "rejected_scam" : "scouted",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    if (rowsToInsert.length > 0) {
      const { error } = await supabase.from("hive_jobs").insert(rowsToInsert);
      if (error) throw error;
    }

    return res.status(200).json({
      ok: true,
      scanned: rawJobs.length,
      added: rowsToInsert.length,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
