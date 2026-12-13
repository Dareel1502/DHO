import nodemailer from "nodemailer";

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;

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
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const {
    id,
    toEmail,
    clientName,
    subject,
    body,
    generateDraft = false,
    originalMessage = "",
  } = req.body || {};

  // 1-Click AI Draft Helper
  if (generateDraft) {
    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    const fallbackSubject = `Re: Your inquiry on Daryl Hans Ocao's Portfolio`;
    const fallbackBody = `Hi ${clientName || "there"},\n\nThanks for reaching out through my portfolio! I received your message and would love to discuss your project details.\n\nWhen would be a good time for a quick chat or call?\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`;

    if (!apiKey) {
      return res
        .status(200)
        .json({ subject: fallbackSubject, body: fallbackBody });
    }

    try {
      const aiRes = await fetch(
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
                    text: `Write a warm, professional, concise email reply from Daryl Hans Ocao (Full-Stack Web Developer & GoHighLevel Automation Specialist) to a prospective client named "${clientName}" (${toEmail}) who sent this message on his portfolio:\n"${originalMessage}"\n\nReturn ONLY valid JSON: {"subject":"...","body":"..."}`,
                  },
                ],
              },
            ],
          }),
        },
      );
      const aiData = await aiRes.json();
      const raw = aiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      return res.status(200).json({
        subject: parsed.subject || fallbackSubject,
        body: parsed.body || fallbackBody,
      });
    } catch {
      return res
        .status(200)
        .json({ subject: fallbackSubject, body: fallbackBody });
    }
  }

  if (!toEmail || !body) {
    return res
      .status(400)
      .json({ error: "Recipient email and message body are required." });
  }

  // Uses pysnc15@gmail.com for Visitor Message replies
  const gmailUser = process.env.MESSAGES_GMAIL_USER || "pysnc15@gmail.com";
  const gmailPass =
    process.env.MESSAGES_GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD;

  if (!gmailPass) {
    return res
      .status(500)
      .json({ error: "Missing MESSAGES_GMAIL_APP_PASSWORD in Vercel." });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });

    await transporter.sendMail({
      from: `"Daryl Hans Ocao" <${gmailUser}>`,
      to: toEmail,
      subject: subject || `Re: Your message to Daryl Hans Ocao`,
      text: body,
    });

    // Mark message as replied in Redis
    if (KV_URL && KV_TOKEN && id) {
      for (const key of ["portfolio:messages", "admin:messages", "messages"]) {
        const existing = await redisCommand(["GET", key]);
        if (existing?.result) {
          const list = JSON.parse(existing.result);
          if (Array.isArray(list)) {
            const updated = list.map((m) =>
              m.id === id
                ? {
                    ...m,
                    replied: true,
                    repliedAt: new Date().toISOString(),
                    lastReply: body,
                  }
                : m,
            );
            await redisCommand(["SET", key, JSON.stringify(updated)]);
            break;
          }
        }
      }
    }

    return res.status(200).json({ ok: true, sentFrom: gmailUser });
  } catch (err) {
    return res
      .status(500)
      .json({ error: `Failed to send reply: ${err.message}` });
  }
}
