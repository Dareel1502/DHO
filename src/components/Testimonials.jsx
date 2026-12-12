import { useReveal } from "../hooks/useReveal";
import { testimonials } from "../content";

export default function Testimonials() {
  const ref = useReveal();

  return (
    <section
      id="testimonials"
      ref={ref}
      className="reveal max-w-content mx-auto px-6 py-20 sm:py-28 border-t border-line"
    >
      <p className="font-mono text-xs text-accent mb-3">04 — Testimonials</p>
      <h2 className="font-display font-medium text-2xl sm:text-3xl text-text mb-10">
        What Clients & Partners Say
      </h2>

      <div className="grid sm:grid-cols-2 gap-6">
        {testimonials.map((t) => (
          <figure
            key={t.name}
            className="rounded-2xl bg-surface/60 border border-line p-6 sm:p-7 flex flex-col justify-between gap-4"
          >
            <blockquote className="font-display text-lg italic text-text leading-relaxed">
              "{t.quote}"
            </blockquote>
            <figcaption className="pt-3 border-t border-line/70 text-sm text-muted">
              <span className="font-medium text-text">{t.name}</span>
              <span className="block font-mono text-xs text-faint mt-0.5">
                {t.role}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
