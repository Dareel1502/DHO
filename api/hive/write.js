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

  const { id } = req.body || {};
  if (!id) return res.status(400).json({ error: "Job ID required." });

  const { data: job, error: fetchErr } = await supabase
    .from("hive_jobs")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchErr || !job) {
    return res.status(404).json({ error: "Job not found." });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const fallbackPitch = `Hi ${job.company} team,\n\nI saw your ${job.title} opening on ${job.source} and wanted to reach out right away. I specialize in building high-converting funnels, GoHighLevel automations, and modern web systems that cut manual work and capture more leads.\n\nIn my recent work at Profit Flow AI and with agency clients, I built automated lead generation pipelines, booking flows, and fast web builds that lifted conversion rates by up to 30%. You can review live examples of my builds at https://portfolio-darylhs.vercel.app.\n\nIf you are looking for someone who can jump in immediately and ship reliable results, I would love to connect for a quick chat.\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`;

  if (!apiKey) {
    return res.status(200).json({
      pitch: fallbackPitch,
      requirements: ["Portfolio link", "Short cover message", "Availability"],
    });
  }

  try {
    const prompt = `You are the WRITER BEE assisting Daryl Hans Ocao (portfolio: https://portfolio-darylhs.vercel.app).
Write a tailored, human-sounding job application message for this posting, plus scan what items the applicant needs to submit on the portal.

STRICT WRITING RULES:
1. NEVER use em dashes (—) or en dashes (–) anywhere. Use commas, periods, or simple hyphens only.
2. Sound natural, confident, and conversational like a real senior freelancer, never robotic or overly formal.
3. Highlight Daryl's strongest relevant proof points from his profile below, framed strategically to give him an edge for this specific job without fabricating fake employers.
4. Keep the pitch under 185 words so it fits cleanly inside OnlineJobs.ph, Remotive, or web application forms.
5. Return ONLY valid JSON (no markdown fences):
{
  "pitch": "ready-to-paste application message",
  "requirements": ["item 1 needed on application form", "item 2", "item 3"]
}

Daryl's Real Profile:
${JSON.stringify(aiProfile)}

Target Job:
- Role: ${job.title}
- Company: ${job.company}
- Platform: ${job.source}
- Description: ${job.description}`;

    const aiRes = await fetch(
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
    const aiData = await aiRes.json();
    const raw = aiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());

    const cleanPitch = String(parsed.pitch || fallbackPitch)
      .replace(/—/g, "-")
      .replace(/–/g, "-");
    const requirements = Array.isArray(parsed.requirements)
      ? parsed.requirements
      : ["Cover message", "Portfolio URL"];

    await supabase
      .from("hive_jobs")
      .update({
        application_pitch: cleanPitch,
        key_requirements: requirements,
        status: job.status === "scouted" ? "drafted" : job.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    return res.status(200).json({
      ok: true,
      pitch: cleanPitch,
      requirements,
    });
  } catch {
    return res.status(200).json({
      ok: true,
      pitch: fallbackPitch,
      requirements: ["Cover message", "Portfolio link"],
    });
  }
}
