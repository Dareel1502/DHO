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
    "I build websites, local SEO platforms and automated lead systems that convert.",
  focus:
    "Full-stack development, UI/UX, local SEO and GoHighLevel automation for businesses that want more leads.",
  email: "psync15@gmail.com",
  phone: "+63 938 4247 715",
  phoneSms: "sms:09384247715",
  facebook: "https://www.facebook.com/DarylHansOcao",
  instagram: "https://www.instagram.com/dryl.hns/",
  telegram: "https://web.telegram.org/k/",
  calendlyUrl: "https://calendly.com/psync15/30min",
  web3formsAccessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY,
  resumeUrl: "/Daryl-Hans-Ocao-Resume.pdf",
};

export const capabilities = [
  "Web Development",
  "Frontend Architecture",
  "Multi-Location SEO",
  "CRM Automation",
  "A2P 10DLC Systems",
];

export const stats = [
  { value: "10+", label: "Production Websites" },
  { value: "50+", label: "Completed Projects" },
  { value: "24/7", label: "Client Support" },
];

export const about = {
  intro:
    "I'm a Software Engineer and Web Developer who builds fast, reliable web systems.",
  overview:
    "I create websites, local SEO platforms and lead pipelines that help businesses win more customers.",
  competencies:
    "Frontend engineering, multi-city SEO, schema markup, DNS/SSL migrations and CRM automation.",
  stackIntro:
    "Modern web and automation tools, from React interfaces to compliant CRM pipelines.",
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
  "Web development and automation built for speed, search visibility and leads.";

export const services = [
  {
    name: "Full-Stack Web Development & UI Architecture",
    description:
      "Fast, responsive websites and React interfaces with clean, accessible UX.",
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
      "City service pages, schema markup, analytics and zero-downtime DNS migrations.",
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
      "Automated lead routing, compliant SMS opt-ins and AI-assisted booking.",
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
      "Local SEO site covering 15+ Alabama municipalities, with quote forms and emergency call routing.",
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
      "21-city Alabama platform with local landing pages and a vehicle-offer intake flow.",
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
      "Service site for a Birmingham master electrician, with city pages and instant estimates.",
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
      "Statewide Alabama roofing site built for urgent mobile visitors and inspection bookings.",
  },
  {
    name: "Titans of Timber Fence & Stain",
    domain: "titansoftimber.com",
    link: "https://titansoftimber.com",
    category: "Service & Trades",
    tagline: "Custom Fencing Showcase & Automated Estimate System",
    stack: ["Frontend UI", "Automated Follow-Up", "Local SEO", "CRM Webhook"],
    description:
      "Fencing and staining site for a Dallas, GA contractor, with automated estimate intake.",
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
      "Remodeling site serving 14+ Georgia communities, with project galleries and quote capture.",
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
      "Exterior renovation site for Birmingham homeowners, with free-estimate capture.",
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
    description: "Restoration and cleaning site covering Alabama and Florida.",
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
      "Design consulting site with home galleries, plan packages and project intake.",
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
      "Mobile-first site for a Sylacauga, AL tire shop, built to drive calls and visits.",
  },
];

export const experience = [
  {
    role: "Software Engineer & Web Developer",
    company: "Remote · Client & Agency Engineering",
    period: "2022 — Present",
    description:
      "Production websites, SEO platforms and CRM lead systems for US businesses.",
    highlights: [
      "Launched 10+ production websites and multi-city SEO platforms.",
      "Built custom components, schema markup, GA4 tracking and zero-downtime DNS/SSL migrations.",
      "Automated lead routing and SMS/email follow-ups that book estimates.",
    ],
  },
  {
    role: "AI Automation & Funnel Specialist",
    company: "Profit Flow AI (Agency)",
    period: "2025 — Present",
    description:
      "Built the AI and automation behind the agency's client acquisition.",
    highlights: [
      "AI outreach to 100–500 prospects at once, with response rates up to 30%.",
      "AI website generator that builds a live site in under 40 seconds.",
      "Hands-off systems for acquisition, nurturing and fulfillment.",
    ],
  },
  {
    role: "GoHighLevel Funnel & Web Developer",
    company: "Freelance — Client-Based",
    period: "2022 — 2025",
    description:
      "Websites, sales funnels and CRM workflows built directly with business owners.",
    highlights: [
      "Redesigned an e-commerce checkout, lifting completed purchases by 30%.",
      "Cut manual processing time by 55% with automated order updates and alerts.",
      "Resolved customer inquiries and claims 40% faster with connected CRM tools.",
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
      "Training in data organization, cybersecurity basics and technology use.",
    image: certInfoManagementImg,
  },
  {
    name: "Research Festival Representative",
    issuer: "AcendensAsia",
    date: "April 2025",
    year: "2025",
    achievement: "Academic Achievement",
    description: "Represented my school at the Research Festival.",
    image: certResearchRepImg,
  },
  {
    name: "Top 10 Research Project on Finals",
    issuer: "AcendensAsia",
    date: "May 2025",
    year: "2025",
    achievement: "Academic Excellence",
    description: "Placed in the top 10 research projects in the finals.",
    image: certTop10Img,
  },
  {
    name: "Research Festival Champion",
    issuer: "AcendensAsia",
    date: "May 2025",
    year: "2025",
    achievement: "Academic Excellence",
    description: "Won first place at the Research Festival.",
    image: certChampionImg,
  },
  {
    name: "Graduation Certificate",
    issuer: "Bestlink College of The Philippines",
    date: "June 2025",
    year: "2025",
    achievement: "Academic Milestone",
    description: "Completed all academic requirements.",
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
