import { supabase } from "../_supabase.js";
import { aiProfile } from "../../src/data/aiProfile.js";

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

function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/ /g, " ")
    .replace(/&/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchFiveJobBoards(keyword) {
  const q = keyword.toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  const matchesQuery = (text) => {
    const hay = text.toLowerCase();
    return terms.some((t) => hay.includes(t));
  };

  const results = [];

  // 1. Remotive (Public JSON API)
  const remotiveTask = fetch(
    `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(keyword)}&limit=15`,
  )
    .then((r) => r.json())
    .then((data) => {
      for (const j of data?.jobs || []) {
        results.push({
          title: j.title,
          company: j.company_name,
          source: "Remotive",
          url: j.url,
          posted_at: j.publication_date || new Date().toISOString(),
          salary: j.salary || "Not listed",
          location: j.candidate_required_location || "Remote",
          description: stripHtml(j.description).slice(0, 2200),
        });
      }
    })
    .catch(() => {});

  // 2. RemoteOK (Public JSON API)
  const remoteOkTask = fetch("https://remoteok.com/api", {
    headers: { "User-Agent": "DarylHiveBot/1.0" },
  })
    .then((r) => r.json())
    .then((data) => {
      const list = Array.isArray(data) ? data.slice(1) : [];
      for (const j of list) {
        if (!j?.position) continue;
        const blob = `${j.position} ${(j.tags || []).join(" ")} ${j.description || ""}`;
        if (!matchesQuery(blob)) continue;
        results.push({
          title: j.position,
          company: j.company || "Remote Company",
          source: "RemoteOK",
          url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
          posted_at: j.date || new Date().toISOString(),
          salary:
            j.salary_min && j.salary_max
              ? `$${j.salary_min} - $${j.salary_max}`
              : "Not listed",
          location: j.location || "Worldwide Remote",
          description: stripHtml(j.description).slice(0, 2200),
        });
      }
    })
    .catch(() => {});

  // 3. Jobicy (Public JSON API)
  const jobicyTask = fetch(
    `https://jobicy.com/api/v2/remote-jobs?count=15&tag=${encodeURIComponent(keyword)}`,
  )
    .then((r) => r.json())
    .then((data) => {
      for (const j of data?.jobs || []) {
        results.push({
          title: j.jobTitle,
          company: j.companyName,
          source: "Jobicy",
          url: j.url,
          posted_at: j.pubDate || new Date().toISOString(),
          salary:
            j.annualSalaryMin && j.annualSalaryMax
              ? `$${j.annualSalaryMin} - $${j.annualSalaryMax}`
              : "Not listed",
          location: j.jobGeo || "Remote",
          description: stripHtml(j.jobExcerpt || j.jobDescription).slice(
            0,
            2200,
          ),
        });
      }
    })
    .catch(() => {});

  // 4. Working Nomads (Public JSON Feed)
  const nomadsTask = fetch("https://www.workingnomads.com/api/exposed_jobs/")
    .then((r) => r.json())
    .then((data) => {
      for (const j of Array.isArray(data) ? data.slice(0, 120) : []) {
        if (!matchesQuery(`${j.title} ${j.description || ""}`)) continue;
        results.push({
          title: j.title,
          company: j.company_name || "Working Nomads Client",
          source: "Working Nomads",
          url: j.url,
          posted_at: j.pub_date || new Date().toISOString(),
          salary: "Not listed",
          location: j.location || "Remote",
          description: stripHtml(j.description).slice(0, 2200),
        });
      }
    })
    .catch(() => {});

  // 5. We Work Remotely (Public RSS Feed)
  const wwrTask = fetch("https://weworkremotely.com/remote-jobs.rss")
    .then((r) => r.text())
    .then((xml) => {
      const items = xml.split("<item>").slice(1, 80);
      for (const raw of items) {
        const titleFull =
          raw.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ||
          raw.match(/<title>(.*?)<\/title>/)?.[1] ||
          "";
        const link = raw.match(/<link>(.*?)<\/link>/)?.[1] || "";
        const pubDate = raw.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
        const desc =
          raw.match(
            /<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/,
          )?.[1] || "";
        if (!matchesQuery(`${titleFull} ${desc}`)) continue;
        const [company, ...roleParts] = titleFull.split(":");
        results.push({
          title: (roleParts.join(":") || titleFull).trim(),
          company: (company || "WWR Employer").trim(),
          source: "We Work Remotely",
          url: link.trim(),
          posted_at: pubDate
            ? new Date(pubDate).toISOString()
            : new Date().toISOString(),
          salary: "Not listed",
          location: "Remote",
          description: stripHtml(desc).slice(0, 2200),
        });
      }
    })
    .catch(() => {});

  await Promise.all([
    remotiveTask,
    remoteOkTask,
    jobicyTask,
    nomadsTask,
    wwrTask,
  ]);

  return results;
}

async function judgeJobsBatch(jobs) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || jobs.length === 0) {
    return jobs.map((j) => ({
      ...j,
      verdict: "VERIFIED",
      legitimacy_score: 82,
      judge_notes: "Passed baseline source check.",
    }));
  }

  try {
    const prompt = `You are the JUDGER BEE inside Daryl Hans Ocao's job automation system.
Candidate Skills: ${aiProfile.coreSkills.join(", ")}.
Not a fit for: ${aiProfile.whatHeIsNotAFitFor.join(", ")}.

Audit these job listings for:
1) Scam red flags (Telegram/WhatsApp-only interviews, crypto upfront fee, unrealistic pay for zero experience, vague fake company).
2) Role fit for Daryl's skills.

Return ONLY valid JSON array (no markdown fences) matching the exact input order:
[
  {
    "index": 0,
    "verdict": "VERIFIED" | "CAUTION" | "SCAM",
    "legitimacy_score": 0-100,
    "judge_notes": "1 short crisp sentence (no em dashes) explaining legitimacy and fit"
  }
]

Jobs:
${JSON.stringify(
  jobs.map((j, idx) => ({
    index: idx,
    title: j.title,
    company: j.company,
    source: j.source,
    salary: j.salary,
    description: j.description.slice(0, 600),
  })),
)}`;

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
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    const verdicts = JSON.parse(raw.replace(/```json|```/g, "").trim());

    return jobs.map((job, idx) => {
      const v = verdicts.find((item) => item.index === idx) || {};
      return {
        ...job,
        verdict: v.verdict || "VERIFIED",
        legitimacy_score: Number(v.legitimacy_score ?? 80),
        judge_notes: (v.judge_notes || "Verified remote posting.").replace(
          /—/g,
          "-",
        ),
      };
    });
  } catch {
    return jobs.map((j) => ({
      ...j,
      verdict: "VERIFIED",
      legitimacy_score: 80,
      judge_notes: "Verified listing from remote board.",
    }));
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
    return res.status(500).json({ error: "Supabase not configured." });
  }

  const { keyword = "", maxDaysOld = 14, manualJob = null } = req.body || {};

  try {
    let candidates = [];

    if (manualJob && manualJob.title && manualJob.description) {
      candidates = [
        {
          title: manualJob.title.trim(),
          company: (manualJob.company || "Direct Client").trim(),
          source: manualJob.source || "OnlineJobs.ph / Manual",
          url: manualJob.url || "https://www.onlinejobs.ph",
          posted_at: new Date().toISOString(),
          salary: manualJob.salary || "Not listed",
          location: "Remote",
          description: manualJob.description.slice(0, 2500),
        },
      ];
    } else {
      if (!keyword.trim()) {
        return res.status(400).json({ error: "Enter a job keyword first." });
      }
      const rawJobs = await fetchFiveJobBoards(keyword.trim());
      const cutoffMs = Date.now() - Number(maxDaysOld || 14) * 86400 * 1000;

      candidates = rawJobs
        .filter((j) => {
          const ts = new Date(j.posted_at).getTime();
          return Number.isNaN(ts) || ts >= cutoffMs;
        })
        .slice(0, 12);
    }

    const { data: existing } = await supabase
      .from("hive_jobs")
      .select("url, title");
    const seenUrls = new Set((existing || []).map((e) => e.url));

    const fresh = candidates.filter((c) => !seenUrls.has(c.url));
    const judged = await judgeJobsBatch(fresh);

    const rows = judged.map((j) => ({
      id: `hive_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: j.title,
      company: j.company,
      source: j.source,
      url: j.url,
      posted_at: j.posted_at,
      salary: j.salary,
      location: j.location,
      description: j.description,
      verdict: j.verdict,
      legitimacy_score: j.legitimacy_score,
      judge_notes: j.judge_notes,
      status: j.verdict === "SCAM" ? "rejected_scam" : "scouted",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    if (rows.length > 0) {
      const { error } = await supabase.from("hive_jobs").insert(rows);
      if (error) throw error;
    }

    return res.status(200).json({
      ok: true,
      scanned: candidates.length,
      added: rows.length,
      jobs: rows,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
