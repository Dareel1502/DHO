import nodemailer from "nodemailer";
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

async function generateFollowUpEmail(lead) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const fallbackSubject = `Re: ${lead.draft_subject}`;
  const fallbackBody = `Hi ${lead.name} team,\n\nJust floating this back to the top of your inbox in case last week was busy. I'd still love to share a quick homepage concept tailored for ${lead.name} to help capture more local ${lead.category} leads.\n\nNo pressure at all — just reply "yes" if you'd like me to send the preview link over.\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`;

  if (!apiKey) return { subject: fallbackSubject, body: fallbackBody };

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey,
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Write a friendly, low-pressure 7-day follow-up cold email from Daryl Hans Ocao to ${lead.name} (${lead.category}). Reference the previous email subject "${lead.draft_subject}" and their situation: "${lead.situation}". Keep it under 90 words. Return ONLY valid JSON: {"subject":"...","body":"..."}`,
                },
              ],
            },
          ],
        }),
      },
    );
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    return {
      subject: parsed.subject || fallbackSubject,
      body: parsed.body || fallbackBody,
    };
  } catch {
    return { subject: fallbackSubject, body: fallbackBody };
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

  const { id, toEmail, subject, body, isFollowUp = false } = req.body || {};
  if (!id || !toEmail) {
    return res
      .status(400)
      .json({ error: "Lead ID and recipient email are required." });
  }

  const gmailUser = process.env.GMAIL_USER || "darylhans22@gmail.com";
  const gmailPass = process.env.GMAIL_APP_PASSWORD;
  if (!gmailPass) {
    return res
      .status(500)
      .json({ error: "Missing GMAIL_APP_PASSWORD in Vercel." });
  }

  try {
    const { data: lead, error: fetchErr } = await supabase
      .from("outreach_leads")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !lead) {
      return res.status(404).json({ error: "Lead not found." });
    }

    let finalSubject = subject || lead.draft_subject;
    let finalBody = body || lead.draft_body;

    if (isFollowUp && !body) {
      const followUp = await generateFollowUpEmail(lead);
      finalSubject = followUp.subject;
      finalBody = followUp.body;
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });

    await transporter.sendMail({
      from: `"Daryl Hans Ocao" <${gmailUser}>`,
      to: toEmail,
      subject: finalSubject,
      text: finalBody,
    });

    const nowIso = new Date().toISOString();
    const nextStatus = isFollowUp ? "followed_up" : "contacted";

    const { error: updateErr } = await supabase
      .from("outreach_leads")
      .update({
        email: toEmail,
        status: nextStatus,
        last_contacted_at: nowIso,
        last_email_subject: finalSubject,
        updated_at: nowIso,
      })
      .eq("id", id);

    if (updateErr) throw updateErr;

    return res.status(200).json({
      ok: true,
      status: nextStatus,
      sentSubject: finalSubject,
    });
  } catch (err) {
    return res.status(500).json({ error: `Gmail send failed: ${err.message}` });
  }
}
