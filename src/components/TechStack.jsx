import React from "react";
import { about } from "../content";

const TECH_ROWS = [
  {
    category: "Languages",
    items: [
      { name: "JavaScript", id: "js" },
      { name: "TypeScript", id: "ts" },
      { name: "Python", id: "py" },
      { name: "HTML5", id: "html" },
      { name: "CSS3", id: "css" },
      { name: "PHP", id: "php" },
    ],
  },
  {
    category: "Frameworks",
    items: [
      { name: "React", id: "react" },
      { name: "Next.js", id: "nextjs" },
      { name: "Node.js", id: "nodejs" },
      { name: "Tailwind CSS", id: "tailwind" },
      { name: "Vite", id: "vite" },
    ],
  },
  {
    category: "DB & Cloud",
    items: [
      { name: "Redis", id: "redis" },
      { name: "Supabase", id: "supabase" },
      { name: "MySQL", id: "mysql" },
      { name: "Vercel", id: "vercel" },
      { name: "Cloudflare", id: "cloudflare" },
    ],
  },
  {
    category: "Tools & AI",
    items: [
      { name: "Git", id: "git" },
      { name: "GitHub", id: "github" },
      { name: "VS Code", id: "vscode" },
      { name: "Postman", id: "postman" },
      { name: "Figma", id: "figma" },
      { name: "Gemini AI", id: "gcp" },
    ],
  },
];

export default function TechStack() {
  return (
    <section id="tech-stack" className="py-16 px-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500 mb-2">
          Stack & Ecosystem
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          Tech Stack
        </h2>
      </div>

      {/* Categorized Table Layout matching your reference */}
      <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#0B0B0C]">
        {/* Top subtle header bar */}
        <div className="h-3 border-b border-neutral-800 bg-neutral-950/80" />

        <div className="divide-y divide-neutral-800">
          {TECH_ROWS.map((row) => (
            <div
              key={row.category}
              className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-center"
            >
              {/* Category Label Column */}
              <div className="px-6 py-4 sm:py-6 text-sm font-bold text-white sm:border-r border-neutral-800 bg-neutral-950/40 h-full flex items-center justify-center sm:justify-center">
                {row.category}
              </div>

              {/* Icons Row */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3.5 px-6 py-5">
                {row.items.map((tech) => (
                  <div
                    key={tech.name}
                    title={tech.name}
                    className="group relative flex flex-col items-center"
                  >
                    {/* Rounded-square icon badge: monochrome/orange-tinted by default, full color ONLY on this icon's hover */}
                    <div className="relative h-12 w-12 rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 transition-all duration-300 group-hover:scale-110 group-hover:border-orange-500 group-hover:shadow-[0_0_16px_rgba(249,115,22,0.35)]">
                      <img
                        src={`https://skillicons.dev/icons?i=${tech.id}&theme=dark`}
                        alt={tech.name}
                        loading="lazy"
                        className="h-full w-full object-cover grayscale sepia-[.35] hue-rotate-[-15deg] saturate-150 brightness-90 contrast-110 transition-all duration-300 group-hover:grayscale-0 group-hover:sepia-0 group-hover:hue-rotate-0 group-hover:saturate-100 group-hover:brightness-100 group-hover:contrast-100"
                      />
                    </div>

                    {/* Tooltip label on hover */}
                    <span className="pointer-events-none absolute -bottom-6 z-10 whitespace-nowrap rounded bg-neutral-900 border border-orange-500/40 px-2 py-0.5 text-[10px] font-medium text-orange-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      {tech.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
