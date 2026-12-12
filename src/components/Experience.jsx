import { CheckCircle2 } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { experience } from "../content";

export default function Experience() {
  const ref = useReveal();

  return (
    <section
      id="experience"
      ref={ref}
      className="reveal max-w-content mx-auto px-6 py-20 sm:py-28 border-t border-line"
    >
      <p className="font-mono text-xs text-accent mb-3">03 — Experience</p>
      <h2 className="font-display font-medium text-2xl sm:text-3xl text-text mb-10">
        4+ Years Building for the Web
      </h2>

      <div className="space-y-6">
        {experience.map((job) => (
          <div
            key={`${job.company}-${job.period}`}
            className="rounded-2xl bg-surface/60 border border-line p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-xl text-text">
                {job.role}
                <span className="text-muted font-body text-base">
                  {" "}
                  · {job.company}
                </span>
              </h3>
              <span className="font-mono text-xs text-accent bg-accent/10 border border-accent/20 rounded-full px-3 py-1 w-fit">
                {job.period}
              </span>
            </div>

            <p className="text-muted leading-relaxed mt-2">{job.description}</p>

            {job.highlights?.length > 0 && (
              <ul className="mt-5 pt-5 border-t border-line/70 space-y-3">
                {job.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      size={16}
                      className="text-accent shrink-0 mt-0.5"
                      strokeWidth={1.75}
                    />
                    <span className="text-sm text-muted leading-relaxed">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
