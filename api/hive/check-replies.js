import { ImapFlow } from "imapflow";
import nodemailer from "nodemailer";
import { supabase } from "../_supabase.js";

function isAuthorized(req) {
  const auth = req.headers.authorization || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const pin = req.headers["x-admin-pin"];
  const cronSecret = req.headers["x-cron-secret"];
  return Boolean(
    bearer ||
    (pin &&
      (pin === process.env.ADMIN_PIN || pin === process.env.ADMIN_SECRET)) ||
    (cronSecret && cronSecret === process.env.ADMIN_SECRET),
  );
}

function extractSnippet(rawSource = "") {
  const text = String(rawSource);
  // Grab plain text body after double newline headers
  const bodyStart = text.indexOf("\r\n\r\n");
  const rawBody = bodyStart !== -1 ? text.slice(bodyStart + 4) : text;
  return rawBody
    .replace(/=\r?\n/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[^\x20-\x7E\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);
}

async function fetchRecentInboxEmails(user, pass) {
  const client = new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
  });

  const emails = [];
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const sinceDate = new Date(Date.now() - 4 * 86400 * 1000);
      const uids = await client.search({ since: sinceDate });
      const recentUids = uids.slice(-20);

      if (recentUids.length > 0) {
        for await (const msg of client.fetch(recentUids, {
          envelope: true,
          source: { start: 0, maxLength: 3500 },
        })) {
          const fromAddr = msg.envelope?.from?.[0]?.address || "";
          const fromName = msg.envelope?.from?.[0]?.name || "";
          const subject = msg.envelope?.subject || "";

          // Skip our own sent alerts or self-emails
          if (
            fromAddr.toLowerCase() === user.toLowerCase() ||
            subject.toLowerCase().includes("hive alert:")
          ) {
            continue;
          }

          emails.push({
            uid: msg.uid,
            from: `${fromName} <${fromAddr}>`.trim(),
            subject,
            date: msg.envelope?.date
              ? new Date(msg.envelope.date).toISOString()
              : new Date().toISOString(),
            snippet: extractSnippet(msg.source?.toString("utf8") || ""),
          });
        }
      }
    } finally {
      lock.release();
    }
    await client.logout();
  } catch (err) {
    try {
      await client.close();
    } catch {}
    throw err;
  }

  return emails;
}

async function verifyMatchesWithAi(appliedJobs, inboxEmails) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  // Fallback heuristic if Gemini key is absent
  if (!apiKey) {
    const basicMatches = [];
    for (const job of appliedJobs) {
      const co = job.company.toLowerCase().trim();
      const hit = inboxEmails.find((e) =>
        `${e.from} ${e.subject} ${e.snippet}`.toLowerCase().includes(co),
      );
      if (hit) {
        basicMatches.push({
          jobId: job.id,
          summary: `From ${hit.from} | Subject: "${hit.subject}" - ${hit.snippet.slice(0, 160)}`,
        });
      }
    }
    return basicMatches;
  }

  const prompt = `You are the CHECKER BEE in Daryl Hans Ocao's job application tracker.
Compare Daryl's APPLIED JOBS against recent INBOX EMAILS and identify ONLY genuine human/recruiter replies, interview invites, or follow-up questions from employers.

IGNORE:
- Automated "Thank you for applying / Application received" confirmation receipts
- Generic job alert newsletters or marketing emails

Return ONLY valid JSON array (no markdown fences). Return [] if no genuine reply matches:
[
  {
    "jobId": "exact id from APPLIED JOBS",
    "summary": "1-2 concise sentences (no em dashes) summarizing who replied, what they asked, and next step"
  }
]

APPLIED JOBS:
${JSON.stringify(
  appliedJobs.map((j) => ({
    jobId: j.id,
    title: j.title,
    company: j.company,
    platform: j.source,
    appliedAt: j.applied_at,
  })),
)}

RECENT INBOX EMAILS:
${JSON.stringify(inboxEmails)}`;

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
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  return Array.isArray(parsed) ? parsed : [];
}

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!supabase) {
    return res.status(500).json({ error: "Supabase not configured." });
  }

  // Monitors the application inbox (pysnc15@gmail.com if set, else GMAIL_USER)
  const monitorUser =
    process.env.MESSAGES_GMAIL_USER ||
    process.env.GMAIL_USER ||
    "darylhans22@gmail.com";
  const monitorPass =
    process.env.MESSAGES_GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD;

  // Sends Reporter Bee alert digests to your primary notification inbox
  const alertToUser = process.env.GMAIL_USER || monitorUser;
  const alertPass = process.env.GMAIL_APP_PASSWORD || monitorPass;

  const {
    jobId,
    senderEmail = "",
    subject = "",
    snippet = "",
  } = req.body || {};

  try {
    const { data: appliedJobs } = await supabase
      .from("hive_jobs")
      .select("*")
      .in("status", ["applied", "interview"]);

    const jobs = appliedJobs || [];
    if (jobs.length === 0) {
      return res.status(200).json({
        ok: true,
        matched: false,
        checkedCount: 0,
        message: "Checker Bee: No jobs marked as 'Applied' yet.",
      });
    }

    const verifiedMatches = [];

    // Path 1: Manual entry from Hive UI
    if (jobId || senderEmail || subject || snippet) {
      let target = jobId ? jobs.find((j) => j.id === jobId) : null;
      if (!target) {
        const hay = `${senderEmail} ${subject} ${snippet}`.toLowerCase();
        target = jobs.find(
          (j) =>
            hay.includes(j.company.toLowerCase()) ||
            hay.includes(j.title.toLowerCase()),
        );
      }
      if (target) {
        verifiedMatches.push({
          job: target,
          summary: (
            snippet ||
            subject ||
            `Reply logged from ${senderEmail || target.company}`
          ).replace(/—/g, "-"),
        });
      }
    } else if (monitorPass) {
      // Path 2: Automated Gmail IMAP + Gemini AI verification
      const inboxEmails = await fetchRecentInboxEmails(
        monitorUser,
        monitorPass,
      );
      const aiHits = await verifyMatchesWithAi(jobs, inboxEmails);

      for (const hit of aiHits) {
        const matchedJob = jobs.find((j) => j.id === hit.jobId);
        if (matchedJob) {
          verifiedMatches.push({
            job: matchedJob,
            summary: String(hit.summary || "Employer reply detected.").replace(
              /—/g,
              "-",
            ),
          });
        }
      }
    } else {
      return res.status(400).json({
        error: "Missing Gmail App Password in Vercel Environment Variables.",
      });
    }

    if (verifiedMatches.length === 0) {
      return res.status(200).json({
        ok: true,
        matched: false,
        checkedCount: jobs.length,
        message: `Checker Bee scanned ${monitorUser} across ${jobs.length} applied job(s). No new employer replies yet.`,
      });
    }

    const transporter = alertPass
      ? nodemailer.createTransport({
          service: "gmail",
          auth: { user: alertToUser, pass: alertPass },
        })
      : null;

    const nowIso = new Date().toISOString();

    for (const item of verifiedMatches) {
      await supabase
        .from("hive_jobs")
        .update({
          status: "replied",
          reply_snippet: item.summary,
          replied_at: nowIso,
          updated_at: nowIso,
        })
        .eq("id", item.job.id);

      if (transporter) {
        const appliedDate = item.job.applied_at
          ? new Date(item.job.applied_at).toLocaleDateString()
          : "Recently";

        await transporter.sendMail({
          from: `"The Hive Reporter Bee" <${alertToUser}>`,
          to: alertToUser,
          subject: `Hive Alert: ${item.job.company} replied to your ${item.job.title} application!`,
          text: `Reporter Bee Status Report:\n\nRole: ${item.job.title}\nCompany: ${item.job.company}\nPlatform Applied: ${item.job.source}\nDate Applied: ${appliedDate}\nJob Posting: ${item.job.url}\n\nEmployer Reply Summary:\n${item.summary}\n\nOpen your Admin Dashboard -> The Hive to review your application pitch and follow up.`,
        });
      }
    }

    return res.status(200).json({
      ok: true,
      matched: true,
      matchedCount: verifiedMatches.length,
      message: `Reporter Bee detected ${verifiedMatches.length} reply(s) (${verifiedMatches
        .map((m) => m.job.company)
        .join(", ")}) and sent an alert email to ${alertToUser}!`,
    });
  } catch (err) {
    return res.status(500).json({ error: `Checker Bee error: ${err.message}` });
  }
}
