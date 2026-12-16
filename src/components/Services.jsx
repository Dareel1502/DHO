import { useReveal } from "../hooks/useReveal";
import { services, servicesIntro } from "../content";

export default function Services() {
  const ref = useReveal();

  return (
    <section
      id="services"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 sm:pt-28 pb-10 border-t border-line"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">
            02 — Capabilities
          </p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Engineering & Web Services
          </h2>
        </div>
        <p className="text-sm text-muted leading-relaxed max-w-xl lg:text-right">
          {servicesIntro}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {services.map((service, i) => (
          <div
            key={service.name}
            className="rounded-2xl bg-surface/65 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-accent/50 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="font-mono text-xs text-accent bg-accent/10 border border-accent/25 rounded-lg px-2.5 py-1">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                  CORE PILLAR
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-xl text-text mb-3 leading-snug">
                {service.name}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {service.description}
              </p>
            </div>

            <ul className="flex flex-wrap gap-1.5 pt-4 border-t border-line/60">
              {service.items.map((item) => (
                <li
                  key={item}
                  className="font-mono text-[11px] text-muted bg-bg/80 border border-line rounded-full px-3 py-1"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
