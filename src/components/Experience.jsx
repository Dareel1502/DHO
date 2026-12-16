import { Briefcase, CheckCircle2 } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { experience } from "../content";

export default function Experience() {
  const ref = useReveal();

  return (
    <section
      id="experience"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">03 — Experience</p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Engineering & Automation Track Record
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">
          PRODUCTION DELIVERY TIMELINE
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {experience.map((item, idx) => (
          <article
            key={`${item.role}-${item.period}`}
            className="rounded-2xl bg-surface/65 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-accent/50 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent bg-accent/10 border border-accent/25 rounded-full px-3 py-1">
                  <Briefcase size={12} />
                  {item.period}
                </span>
                <span className="font-mono text-xs text-faint">0{idx + 1}</span>
              </div>

              <h3 className="font-display text-lg sm:text-xl text-text mb-1 leading-snug">
                {item.role}
              </h3>
              <p className="font-mono text-xs text-accent mb-4">
                {item.company}
              </p>

              <p className="text-sm text-muted leading-relaxed mb-5">
                {item.description}
              </p>
            </div>

            {item.highlights?.length > 0 && (
              <ul className="space-y-2.5 pt-4 border-t border-line/60">
                {item.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-muted leading-relaxed"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
