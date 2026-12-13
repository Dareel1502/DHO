import React from "react";
import { about } from "../content";

const TECH_GROUPS = [
  {
    category: "Languages",
    items: [
      {
        name: "JavaScript",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
      },
      {
        name: "TypeScript",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
      },
      {
        name: "Python",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
      },
      {
        name: "HTML5",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
      },
      {
        name: "CSS3",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
      },
    ],
  },
  {
    category: "Frameworks & CMS",
    items: [
      {
        name: "React",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
      },
      {
        name: "Next.js",
        icon: "https://cdn.simpleicons.org/nextdotjs/FFFFFF",
      },
      {
        name: "Tailwind CSS",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
      },
      {
        name: "Node.js",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
      },
      {
        name: "Vite",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg",
      },
      {
        name: "WordPress",
        icon: "https://cdn.simpleicons.org/wordpress/21759B",
      },
    ],
  },
  {
    category: "Database",
    items: [
      {
        name: "Redis",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg",
      },
      {
        name: "MySQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
      },
      {
        name: "PostgreSQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
      },
      {
        name: "Supabase",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg",
      },
      {
        name: "MongoDB",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
      },
    ],
  },
  {
    category: "CRM, Automation & Cloud",
    items: [
      {
        name: "GoHighLevel",
        customIcon: (
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 grayscale contrast-125 brightness-75 opacity-70 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:brightness-100 group-hover:opacity-100 group-hover:scale-110"
            fill="none"
          >
            <rect width="24" height="24" rx="5" fill="#155EEF" />
            <path
              d="M7 15.5V10.5M12 15.5V7.5M17 15.5V11.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M15 9.5L17 7.5L19 9.5"
              stroke="#FBBF24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ),
      },
      {
        name: "Make",
        icon: "https://cdn.simpleicons.org/make/6D00CC",
      },
      {
        name: "n8n",
        icon: "https://cdn.simpleicons.org/n8n/EA4B71",
      },
      {
        name: "Gemini AI",
        icon: "https://cdn.simpleicons.org/googlegemini/8E75B2",
      },
      {
        name: "Vercel",
        icon: "https://cdn.simpleicons.org/vercel/FFFFFF",
      },
      {
        name: "Cloudflare",
        icon: "https://cdn.simpleicons.org/cloudflare/F38020",
      },
      {
        name: "Git",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
      },
    ],
  },
];

export default function TechStack() {
  return (
    <div className="max-w-4xl mx-auto px-6 pb-24 -mt-8">
      {/* Matches your 01 / 02 / 03 Service cards as card 04 */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111111]/90 p-7 sm:p-9 transition-colors duration-300 hover:border-amber-500/35">
        <div className="flex items-start gap-4">
          {/* Numbered warm-amber badge matching 01, 02, 03 */}
          <span className="mt-1 inline-flex shrink-0 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-medium text-amber-400">
            04
          </span>

          <div className="w-full">
            {/* Serif title matching "Full-Stack Web Development & UI Architecture" */}
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Core Tech Stack & Ecosystem
            </h3>

            {/* Monospace description matching your Service card copy */}
            <p className="mt-2.5 font-mono text-xs sm:text-sm leading-relaxed text-neutral-400">
              {about.stackIntro}
            </p>

            {/* Categorized pill rows matching your Service tag pills */}
            <div className="mt-6 space-y-4 border-t border-white/[0.07] pt-6">
              {TECH_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4"
                >
                  <span className="w-40 shrink-0 font-mono text-[11px] uppercase tracking-wider text-amber-400/80">
                    {group.category}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {group.items.map((tech) => (
                      <div
                        key={tech.name}
                        className="group inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 transition-all duration-300 hover:border-amber-500/45 hover:bg-amber-500/[0.06]"
                      >
                        {tech.customIcon ? (
                          tech.customIcon
                        ) : (
                          <img
                            src={tech.icon}
                            alt={tech.name}
                            loading="lazy"
                            className="h-4 w-4 object-contain grayscale contrast-125 brightness-75 opacity-70 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:brightness-100 group-hover:opacity-100 group-hover:scale-110"
                          />
                        )}
                        <span className="font-mono text-xs text-neutral-400 transition-colors duration-300 group-hover:text-white">
                          {tech.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
