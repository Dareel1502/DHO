// Plain-text data fed to the AI as context. Keep this separate from
// content.js because content.js imports image assets that shouldn't
// be bundled into the serverless function.

export const aiProfile = {
  name: "Daryl Hans Ocao",
  handle: "daryl.ocao",
  role: "Software Engineer | Web Developer | Automation Specialist",
  tagline: "Engineering scalable web architectures & growth systems",
  location: "Philippines (working remotely with US & international clients)",
  stats: {
    yearsExperience: "4+",
    completedProjects: "30+",
    clientSatisfaction: "100%",
  },
  summary:
    "Daryl Hans Ocao is a Software Engineer, Web Developer, and Automation Specialist with 4+ years of experience and 30+ completed projects. He engineers high-converting websites, multi-location local SEO architectures, structured JSON-LD schema systems, and GoHighLevel (GHL) CRM automations — pairing clean, responsive React/JavaScript UI with resilient backend webhook and A2P 10DLC messaging pipelines.",

  capabilities: [
    "Web Development",
    "Frontend Architecture",
    "Multi-Location SEO",
    "CRM Automation",
    "A2P 10DLC Systems",
  ],

  coreSkills: [
    "Full-Stack Web Development & Frontend Architecture (React, JavaScript, Tailwind CSS, HTML5, CSS3, Vite)",
    "Python scripting & AI automation pipelines",
    "GoHighLevel (GHL) custom websites, funnels, snapshots, workflows, and CRM setups",
    "Programmatic Multi-Location & Multi-City Local SEO Architecture",
    "Technical SEO & Analytics (JSON-LD structured schema markup, XML sitemaps, GA4 & tagging)",
    "Zero-downtime DNS & SSL Migrations (Cloudflare, GoDaddy)",
    "CRM Webhook Automation (Make, n8n, GHL inbound/outbound webhooks, Redis)",
    "A2P 10DLC Carrier-Compliant SMS Systems, opt-in forms, and AI-assisted appointment booking",
  ],

  techStack: {
    languages: ["JavaScript", "TypeScript", "Python", "HTML5", "CSS3", "PHP"],
    frameworks: ["React", "Next.js", "Node.js", "Tailwind CSS", "Vite"],
    dbAndCloud: ["Redis", "Supabase", "MySQL", "Vercel", "Cloudflare"],
    toolsAndAI: [
      "Git",
      "GitHub",
      "VS Code",
      "Make",
      "n8n",
      "Gemini AI",
      "GoHighLevel (GHL)",
    ],
  },

  services: [
    {
      name: "Full-Stack Web Development & UI Architecture",
      details:
        "Responsive, high-speed multi-page websites and custom React/JavaScript interfaces engineered for clean UX, accessibility, and Core Web Vitals.",
      items: [
        "React & JavaScript",
        "Tailwind CSS",
        "Responsive UI/UX",
        "GHL Custom Builds",
      ],
    },
    {
      name: "Programmatic Local SEO & Technical Infrastructure",
      details:
        "Scalable city-specific service architectures, structured JSON-LD schema markup, XML sitemaps, GA4 telemetry, and zero-downtime DNS migrations.",
      items: [
        "Multi-City Page Systems",
        "JSON-LD Schema",
        "GA4 & Tagging",
        "Cloudflare & DNS",
      ],
    },
    {
      name: "CRM Automation & A2P 10DLC Messaging Systems",
      details:
        "Backend webhook pipelines, automated lead routing, carrier-compliant SMS opt-in architecture, and AI-assisted appointment booking workflows.",
      items: [
        "Inbound Webhooks",
        "A2P 10DLC Compliance",
        "SMS/Email Pipelines",
        "Booking Automation",
      ],
    },
  ],

  experience: [
    {
      role: "Software Engineer & Web Developer",
      company: "Remote · Client & Agency Engineering",
      period: "2022 — Present · 4+ Yrs",
      summary:
        "Designs, develops, and deploys production websites, multi-location SEO architectures, and automated CRM lead engines for US home-service, consulting, and automotive businesses.",
      highlights: [
        "Architected and launched 10+ production websites and multi-city local SEO platforms across construction, electrical, plumbing, roofing, and automotive verticals.",
        "Engineered custom frontend components, structured JSON-LD schema, GA4 analytics tracking, and zero-downtime DNS/SSL migrations across Cloudflare and GoDaddy.",
        "Built backend lead-routing webhooks, A2P 10DLC compliant opt-in systems, and automated SMS/email follow-up pipelines that convert web traffic into booked estimates.",
      ],
    },
    {
      role: "AI Automation & Funnel Specialist",
      company: "Profit Flow AI (Agency)",
      period: "2025 — Present",
      summary:
        "Built the AI and automation backbone behind client acquisition — helping agency clients fill their pipeline, onboard faster, and scale without adding headcount.",
      highlights: [
        "Built AI-powered outreach systems messaging 100–500 prospects at once with business-specific messaging, generating response rates up to 30%.",
        "Engineered an AI website generator that turns a business name into a live, professional site in under 40 seconds.",
        "Delivered end-to-end automated systems for acquisition, nurturing, and fulfillment.",
      ],
    },
    {
      role: "GoHighLevel Funnel & Web Developer",
      company: "Freelance — Client-Based",
      period: "2022 — 2025",
      summary:
        "Partnered directly with business owners to build high-converting websites, sales funnels, and back-office CRM workflows.",
      highlights: [
        "Redesigned an e-commerce funnel around a streamlined checkout flow, lifting completed purchases by 30% and cutting cart abandonment.",
        "Automated order confirmations, shipping updates, and inventory alerts, cutting manual processing time by 55%.",
        "Connected CRM and support tools so customer inquiries and claims resolved 40% faster.",
      ],
    },
  ],

  notableProjects: [
    {
      name: "Culbert Plumbing",
      url: "https://culbertplumbingllc.net",
      category: "Multi-Location SEO",
      summary:
        "Scalable local SEO architecture covering 15+ Alabama municipalities with dedicated service-area landing pages, JSON-LD schema, A2P-compliant quote forms, and 24/7 mobile emergency lead routing.",
    },
    {
      name: "Riteway Title Pawn",
      url: "https://ritewaytitlepawn.com",
      category: "Multi-Location SEO",
      summary:
        "21-city regional web platform across Alabama featuring multi-city routing, structured data, streamlined vehicle-offer intake funnels, and compliance disclosures.",
    },
    {
      name: "True Voltage Electrical",
      url: "https://truevoltageal.com",
      category: "Multi-Location SEO",
      summary:
        "Residential and commercial electrical web platform for a Birmingham master electrician with localized city pages, A2P lead capture, and instant estimate workflows.",
    },
    {
      name: "Atlas Roofing & Exteriors",
      url: "https://atlasroofingal.com",
      category: "Multi-Location SEO",
      summary:
        "Statewide Alabama storm-response roofing platform engineered for urgent mobile visitors with regional coverage pages and inspection booking funnels.",
    },
    {
      name: "Titans of Timber Fence & Stain",
      url: "https://titansoftimber.com",
      category: "Service & Trades",
      summary:
        "Conversion-focused web experience for a Dallas, GA fencing and staining contractor integrating interactive service breakdowns with CRM webhooks and automated follow-up.",
    },
    {
      name: "Burnette Builds",
      url: "https://burnettebuilds.com",
      category: "Service & Trades",
      summary:
        "Full-scope home remodeling, custom deck, and finish carpentry platform serving 14+ Georgia communities with geo-targeted pages and quote flows.",
    },
    {
      name: "Rigid Exteriors & Services",
      url: "https://rigidexteriorsbhm.com",
      category: "Service & Trades",
      summary:
        "Outdoor living and exterior renovation platform for Birmingham homeowners covering decks, patio roofs, siding, and staining with free-estimate lead routing.",
    },
    {
      name: "Fleming's Clean",
      url: "https://flemingsclean.com",
      category: "Service & Trades",
      summary:
        "Dual-region (Alabama & Florida) carpet, upholstery, marble polishing, and marine restoration website with multi-region routing and 24/7 estimate UX.",
    },
    {
      name: "Benerin Residential Design",
      url: "https://benerinres.com",
      category: "Consulting & Auto",
      summary:
        "Residential architecture and construction consulting platform featuring completed-home galleries, plan package breakdowns, and a custom project intake flow.",
    },
    {
      name: "Prestige Tire & Auto",
      url: "https://prestigetireandautollc.com",
      category: "Consulting & Auto",
      summary:
        "Mobile-first local automotive and tire service web presence in Sylacauga, AL engineered to turn urgent searches into immediate calls and shop visits.",
    },
  ],

  educationAndCredentials: [
    "Bachelor's Degree Graduate — Bestlink College of The Philippines (June 2025)",
    "Research Festival Champion & Top 10 Research Project Finalist — AcendensAsia (May 2025)",
    "Research Festival Representative — AcendensAsia (April 2025)",
    "Information Management in the Digital Age Certification (November 2024)",
  ],

  testimonials: [
    {
      author: "Adam Harper",
      role: "CEO/Owner",
      quote:
        "Daryl built our GHL system from the ground up — our pipeline runs smoother, follow-ups happen automatically, and I have full visibility into where every lead stands.",
    },
    {
      author: "Julian Jules Pardi",
      role: "GHL & Web Design Specialist",
      quote:
        "He's sharp, fast, and genuinely knows GoHighLevel and web design inside and out.",
    },
  ],

  whatHeIsGoodFor: [
    "Full-stack web development & responsive UI/UX architecture (React, JavaScript, Tailwind CSS)",
    "Building multi-location / multi-city programmatic local SEO platforms with JSON-LD schema and GA4 tracking",
    "GoHighLevel (GHL) custom websites, high-converting funnels, and end-to-end CRM pipeline setups",
    "A2P 10DLC SMS compliance, opt-in forms, backend webhooks, and AI-assisted appointment booking workflows",
    "Zero-downtime DNS & SSL migrations across Cloudflare and GoDaddy",
    "AI automation pipelines (Make, n8n, Python, Gemini AI) and automated lead-nurture systems",
  ],

  whatHeIsNotAFitFor: [
    "Native mobile app development (iOS/Android)",
    "Enterprise backend infrastructure, Kubernetes/DevOps, or large-scale distributed systems",
    "Training machine learning models from scratch or academic data science",
    "Game development, embedded systems, or complex custom software unrelated to web, funnels, or automation",
    "Licensed legal, financial, or medical advisory services",
  ],

  contact: {
    email: "psync15@gmail.com",
    phone: "+63 938 4247 715",
    calendly: "https://calendly.com/psync15/30min",
    portfolio: "https://portfolio-darylhs.vercel.app/",
  },
};
