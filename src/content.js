// All editable copy/data for the site lives here.

// Certificate images — place matching files in src/assets
import certInfoManagementImg from "./assets/cert-information-management.png";
import certResearchRepImg from "./assets/cert-research-representative.jpg";
import certTop10Img from "./assets/cert-top10-research.jpg";
import certChampionImg from "./assets/cert-research-champion.jpg";
import certGraduationImg from "./assets/cert-graduation.jpg";

export const profile = {
  name: "Daryl Hans Ocao",
  handle: "daryl.ocao",
  role: "Software Engineer | Web Developer | Automation Specialist",
  tagline: "engineering scalable web architectures & growth systems",
  headline:
    "I engineer high-converting websites, multi-location SEO architectures, and automated lead-capture systems.",
  focus:
    "Full-stack web development, responsive UI/UX, local SEO infrastructure, and GoHighLevel CRM automations — working together to attract qualified traffic, convert visitors, and streamline client operations.",
  email: "psync15@gmail.com",
  phone: "+63 938 4247 715",
  phoneSms: "sms:09384247715",
  facebook: "https://www.facebook.com/DarylHansOcao",
  instagram: "https://www.instagram.com/dryl.hns/",
  telegram: "https://web.telegram.org/k/",
  calendlyUrl: "https://calendly.com/psync15/30min",
  web3formsAccessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY,
  resumeUrl: "/resume.pdf",
};

export const capabilities = [
  "Web Development",
  "Frontend Architecture",
  "Multi-Location SEO",
  "CRM Automation",
  "A2P 10DLC Systems",
];

export const stats = [
  { value: "4+", label: "Years Experience" },
  { value: "50+", label: "Completed Projects" },
  { value: "100%", label: "Client Satisfaction" },
];

export const about = {
  intro:
    "I'm a Software Engineer and Web Developer with 4+ years of experience building fast, reliable web systems.",
  overview:
    "I design and engineer high-converting websites, multi-location SEO platforms, and automated lead pipelines that help businesses strengthen their online presence and scale customer acquisition. My approach pairs clean, responsive UI with resilient backend automation.",
  competencies:
    "My core expertise spans frontend engineering, multi-city SEO architecture, structured JSON-LD schema, UI/UX optimization, DNS/SSL migrations, and CRM webhook automation — guiding visitors smoothly from discovery to booked action.",
  stackIntro:
    "I leverage a modern web and automation toolkit to deliver fast, production-grade digital experiences — from custom React/JavaScript interfaces to compliant CRM pipelines.",
};

export const techStack = [
  "React & JavaScript",
  "Tailwind CSS",
  "HTML5 / CSS3",
  "GoHighLevel (GHL)",
  "Local SEO & JSON-LD",
  "Webhooks & A2P SMS",
];

export const servicesIntro =
  "End-to-end web engineering and workflow automation built for speed, search visibility, and measurable lead conversion.";

export const services = [
  {
    name: "Full-Stack Web Development & UI Architecture",
    description:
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
    description:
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
    description:
      "Backend webhook pipelines, automated lead routing, carrier-compliant SMS opt-in architecture, and AI-assisted appointment booking workflows.",
    items: [
      "Inbound Webhooks",
      "A2P 10DLC Compliance",
      "SMS/Email Pipelines",
      "Booking Automation",
    ],
  },
];

// category: "Multi-Location SEO" | "Service & Trades" | "Consulting & Auto"
export const projects = [
  {
    name: "Culbert Plumbing",
    domain: "culbertplumbingllc.net",
    link: "https://culbertplumbingllc.net",
    category: "Multi-Location SEO",
    tagline: "Multi-City Service Architecture & 24/7 Emergency Lead Routing",
    stack: [
      "HTML/CSS/JS",
      "Programmatic Local Pages",
      "Schema JSON-LD",
      "SMS Consent",
    ],
    description:
      "Engineered a scalable local SEO architecture covering 15+ Alabama municipalities with dedicated service-area landing pages, A2P-compliant quote forms, and fast mobile emergency call routing.",
  },
  {
    name: "Riteway Title Pawn",
    domain: "ritewaytitlepawn.com",
    link: "https://ritewaytitlepawn.com",
    category: "Multi-Location SEO",
    tagline: "21-City Regional Web Platform & Instant Offer Funnel",
    stack: [
      "Multi-City Routing",
      "Structured Data",
      "Conversion Forms",
      "Responsive UI",
    ],
    description:
      "Built a multi-location web platform serving 21 cities across Alabama, featuring city-specific landing architecture, streamlined vehicle-offer intake flows, and clear compliance disclosures.",
  },
  {
    name: "True Voltage Electrical",
    domain: "truevoltageal.com",
    link: "https://truevoltageal.com",
    category: "Multi-Location SEO",
    tagline: "Residential & Commercial Electrical Web Platform",
    stack: [
      "Component UI",
      "Local SEO Pages",
      "A2P Lead Capture",
      "Performance Tuning",
    ],
    description:
      "Developed a high-trust service platform for a Birmingham master electrician featuring localized city pages, structured electrical service breakdowns, and instant estimate workflows.",
  },
  {
    name: "Atlas Roofing & Exteriors",
    domain: "atlasroofingal.com",
    link: "https://atlasroofingal.com",
    category: "Multi-Location SEO",
    tagline: "Storm-Response Roofing Platform & Insurance Claims UX",
    stack: [
      "Responsive Architecture",
      "Regional SEO",
      "Lead Pipeline",
      "Fast LCP",
    ],
    description:
      "Architected a statewide Alabama roofing and storm-restoration site designed for urgent mobile visitors, pairing regional coverage pages with inspection booking funnels.",
  },
  {
    name: "Titans of Timber Fence & Stain",
    domain: "titansoftimber.com",
    link: "https://titansoftimber.com",
    category: "Service & Trades",
    tagline: "Custom Fencing Showcase & Automated Estimate System",
    stack: ["Frontend UI", "Automated Follow-Up", "Local SEO", "CRM Webhook"],
    description:
      "Built a conversion-focused web experience for a Dallas, GA fencing and staining contractor, integrating interactive service breakdowns with automated estimate intake.",
  },
  {
    name: "Burnette Builds",
    domain: "burnettebuilds.com",
    link: "https://burnettebuilds.com",
    category: "Service & Trades",
    tagline: "Full-Scope Home Remodeling & Carpentry Portfolio",
    stack: [
      "Multi-Service Grid",
      "Project Gallery",
      "Geo-Targeted Pages",
      "Quote Flow",
    ],
    description:
      "Developed a comprehensive remodeling, custom deck, and finish carpentry platform serving 14+ Georgia communities with structured project showcases and quote capture.",
  },
  {
    name: "Rigid Exteriors & Services",
    domain: "rigidexteriorsbhm.com",
    link: "https://rigidexteriorsbhm.com",
    category: "Service & Trades",
    tagline: "Outdoor Living & Exterior Renovation Platform",
    stack: [
      "Modern Grid Layout",
      "Service Area Matrix",
      "Mobile UX",
      "Lead Routing",
    ],
    description:
      "Engineered a clean exterior renovation site for Birmingham homeowners covering decks, patio roofs, siding, and staining with streamlined free-estimate capture.",
  },
  {
    name: "Fleming's Clean",
    domain: "flemingsclean.com",
    link: "https://flemingsclean.com",
    category: "Service & Trades",
    tagline: "Multi-State Carpet, Stone & Marine Restoration Site",
    stack: [
      "Multi-Region Routing",
      "Service Taxonomy",
      "24/7 Estimate UX",
      "SEO",
    ],
    description:
      "Structured a dual-region (Alabama & Florida) restoration website organizing specialized carpet, upholstery, marble polishing, and marine cleaning services.",
  },
  {
    name: "Benerin Residential Design",
    domain: "benerinres.com",
    link: "https://benerinres.com",
    category: "Consulting & Auto",
    tagline: "Architectural Design & Construction Consulting Platform",
    stack: [
      "Portfolio Showcase",
      "Project Intake Sheet",
      "Information Architecture",
    ],
    description:
      "Designed and structured a residential architecture and consulting site featuring completed-home galleries, plan package breakdowns, and a custom project intake flow.",
  },
  {
    name: "Prestige Tire & Auto",
    domain: "prestigetireandautollc.com",
    link: "https://prestigetireandautollc.com",
    category: "Consulting & Auto",
    tagline: "Local Automotive & Tire Service Web Presence",
    stack: [
      "Local Search Optimization",
      "Mobile-First UI",
      "Direct Call/Quote UX",
    ],
    description:
      "Built a fast, mobile-first local automotive service website in Sylacauga, AL engineered to turn urgent tire and repair searches into immediate phone calls and shop visits.",
  },
];

export const experience = [
  {
    role: "Software Engineer & Web Developer",
    company: "Remote · Client & Agency Engineering",
    period: "2022 — Present · 4+ Yrs",
    description:
      "4+ years designing, developing, and deploying production websites, multi-location SEO architectures, and automated CRM lead engines for US home-service, consulting, and automotive businesses.",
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
    description:
      "Built the AI and automation backbone behind client acquisition — helping the agency's clients fill their pipeline, onboard faster, and scale without adding headcount.",
    highlights: [
      "Built AI-powered outreach systems that message 100–500 prospects at once with business-specific messaging, generating response rates up to 30% and keeping pipelines consistently full.",
      "Engineered an AI website generator that turns a business name into a live, professional site in under 40 seconds — cutting typical launch time from weeks to seconds.",
      "Delivered end-to-end, hands-off systems for acquisition, nurturing, and fulfillment that cut operational workload while keeping every client experience personal.",
    ],
  },
  {
    role: "GoHighLevel Funnel & Web Developer",
    company: "Freelance — Client-Based",
    period: "2022 — 2025",
    description:
      "Partnered directly with business owners to build high-converting websites, sales funnels, and back-office CRM workflows — turning slow, manual operations into fast, automated growth systems.",
    highlights: [
      "Redesigned an e-commerce funnel around a streamlined checkout flow, lifting completed purchases by 30% and cutting cart abandonment.",
      "Automated order confirmations, shipping updates, and inventory alerts, cutting manual processing time by 55% and virtually eliminating fulfillment errors.",
      "Connected CRM and support tools so customer inquiries and claims resolved 40% faster — boosting client satisfaction and repeat business.",
    ],
  },
];

export const certificates = [
  {
    name: "Information Management in the Digital Age",
    issuer: "Certificate of Completion",
    date: "November 2024",
    year: "2024",
    achievement: "Professional Development",
    description:
      "Completed comprehensive training on managing and securing information in the modern digital landscape, focusing on data organization, cybersecurity principles, and effective technology utilization.",
    image: certInfoManagementImg,
  },
  {
    name: "Research Festival Representative",
    issuer: "AcendensAsia",
    date: "April 2025",
    year: "2025",
    achievement: "Academic Achievement",
    description:
      "Selected to represent the institution in the prestigious Research Festival, showcasing innovative research ideas and contributing to academic excellence through collaborative projects.",
    image: certResearchRepImg,
  },
  {
    name: "Top 10 Research Project on Finals",
    issuer: "AcendensAsia",
    date: "May 2025",
    year: "2025",
    achievement: "Academic Excellence",
    description:
      "Recognized as one of the top 10 research projects in the finals, demonstrating exceptional critical thinking, rigorous methodology, and impactful research findings.",
    image: certTop10Img,
  },
  {
    name: "Research Festival Champion",
    issuer: "AcendensAsia",
    date: "May 2025",
    year: "2025",
    achievement: "Academic Excellence",
    description:
      "Achieved first place at the Research Festival, demonstrating outstanding research innovation, effective collaboration, and superior presentation skills among competing projects.",
    image: certChampionImg,
  },
  {
    name: "Graduation Certificate",
    issuer: "Bestlink College of The Philippines",
    date: "June 2025",
    year: "2025",
    achievement: "Academic Milestone",
    description:
      "Awarded upon successful completion of all academic requirements, symbolizing dedication, perseverance, and outstanding academic achievement throughout the program.",
    image: certGraduationImg,
  },
];

export const testimonials = [
  {
    quote:
      "Daryl completely transformed how we bring in and manage clients. He built our GHL system from the ground up and it just works — our pipeline runs smoother, follow-ups happen automatically, and I finally have visibility into where every lead stands.",
    name: "Adam Harper",
    role: "CEO/Owner",
  },
  {
    quote:
      "Working alongside Daryl on GHL builds and web design has been great — he's sharp, fast, and genuinely knows the platform inside and out. Whenever a funnel or automation gets tricky, he's the first person I go to.",
    name: "Julian Jules Pardi",
    role: "GHL & Web Design Specialist",
  },
];
