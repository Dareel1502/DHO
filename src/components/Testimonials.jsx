import { Quote } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { testimonials } from "../content";

export default function Testimonials() {
  const ref = useReveal();

  return (
    <section
      id="testimonials"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">
            04 — Testimonials
          </p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            What Clients & Partners Say
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">
          VERIFIED COLLABORATIONS
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {testimonials.map((t) => (
          <figure
            key={t.name}
            className="rounded-2xl bg-surface/65 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-accent/45 transition-colors"
          >
            <div className="space-y-4">
              <Quote size={20} className="text-accent/70" />
              <blockquote className="font-display text-lg sm:text-xl text-text leading-relaxed">
                "{t.quote}"
              </blockquote>
            </div>
            <figcaption className="pt-4 border-t border-line/70 flex items-center justify-between gap-3">
              <div>
                <span className="font-medium text-sm text-text block">
                  {t.name}
                </span>
                <span className="font-mono text-xs text-faint mt-0.5 block">
                  {t.role}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-accent bg-accent/10 border border-accent/20 rounded-full px-2.5 py-0.5">
                Partner
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
