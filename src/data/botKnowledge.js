export const SECTION_TIPS = {
  top: {
    title: "Welcome",
    text: "Daryl builds high-converting websites and automated client-booking systems so businesses get more leads on autopilot.",
  },
  about: {
    title: "01 — About Daryl",
    text: "Full-stack web developer & GoHighLevel specialist combining clean front-end design with behind-the-scenes CRM automation.",
  },
  experience: {
    title: "02 — Track Record",
    text: "Proven experience shipping multi-page SEO websites, DNS migrations, and automated SMS/email follow-up engines.",
  },
  services: {
    title: "03 — How Daryl Helps",
    text: "Not sure what you need? Pick a service below or hover over any tag to see how it grows your business.",
  },
  work: {
    title: "04 — Live Projects",
    text: "Click any project card to inspect the live build, funnel architecture, and automation workflow behind it.",
  },
  certificates: {
    title: "05 — Verified Skills",
    text: "Click any certificate card to view full credentials and verified training details.",
  },
  testimonials: {
    title: "06 — Client Feedback",
    text: "Real feedback from founders and agency partners who worked directly with Daryl.",
  },
  contact: {
    title: "07 — Ready to Start?",
    text: "Have a website, funnel, or automation idea? Click 'Send a message' to reach Daryl directly.",
  },
};

export const KEYWORD_TIPS = [
  {
    match: /ghl|gohighlevel|funnel|crm/i,
    title: "GoHighLevel & Funnels",
    text: "All-in-one customer pipelines that capture leads from your site and automatically follow up via SMS and email.",
  },
  {
    match: /a2p|10dlc|sms|automation|workflow/i,
    title: "SMS & Workflow Automation",
    text: "Carrier-compliant text messaging and automated booking workflows that turn missed calls into booked appointments.",
  },
  {
    match: /seo|schema|sitemap|analytics|ga4/i,
    title: "Local SEO & Analytics",
    text: "Technical search optimization, structured schema markup, and tracking so local customers actually find you on Google.",
  },
  {
    match: /react|vite|tailwind|javascript|html|css/i,
    title: "Modern Web Engineering",
    text: "Fast, custom-coded responsive interfaces built for speed, clean UX, and higher visitor conversion.",
  },
  {
    match: /dns|domain|cloudflare|wordpress|wix/i,
    title: "Zero-Downtime Migrations",
    text: "Smooth domain transfers, SSL security, and DNS setup handled end-to-end without breaking your email or live site.",
  },
];

export const QUICK_QUESTIONS = [
  {
    id: "build",
    label: "What can Daryl build for me?",
    answer:
      "Custom websites, lead-gen funnels, AI SMS booking agents, and full GoHighLevel CRM automations tailored to service businesses.",
  },
  {
    id: "confused",
    label: "Explain this section simply",
    action: "explain_current",
  },
  {
    id: "hire",
    label: "How do we start a project?",
    answer:
      "Send a quick note with your goals—Daryl replies within 24 hours with a clear plan and timeline.",
    showContactCta: true,
  },
];

export function getTipForElement(el) {
  if (!el) return null;
  const label = (el.innerText || el.getAttribute("aria-label") || "").trim();
  if (!label) return null;

  for (const item of KEYWORD_TIPS) {
    if (item.match.test(label)) {
      return { title: item.title, text: item.text };
    }
  }

  const heading = el.querySelector("h3");
  if (heading?.innerText) {
    return {
      title: heading.innerText.trim(),
      text: "Click this card to open the full case preview, tech details, and live link.",
    };
  }

  return null;
}

export function buildContextualPrompt(
  userQuestion,
  currentSection,
  focusedLabel,
) {
  const sectionInfo = SECTION_TIPS[currentSection]?.title || currentSection;
  const focusNote = focusedLabel ? ` while looking at "${focusedLabel}"` : "";
  return `[Visitor is viewing section "${sectionInfo}"${focusNote} on Daryl's portfolio. Answer briefly in 2-3 clear, friendly sentences as Daryl's mini portfolio guide bot.]\n\nVisitor question: ${userQuestion}`;
}
