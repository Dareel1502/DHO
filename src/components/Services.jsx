import { useReveal } from "../hooks/useReveal";
import { services, servicesIntro } from "../content";

export default function Services() {
  const ref = useReveal();

  return (
    <section
      id="services"
      ref={ref}
      className="reveal max-w-content mx-auto px-6 py-20 sm:py-28 border-t border-line"
    >
      <p className="font-mono text-xs text-accent mb-3">02 — Capabilities</p>
      <h2 className="font-display font-medium text-2xl sm:text-3xl text-text mb-4">
        Engineering & Web Services
      </h2>
      <p className="text-muted leading-relaxed max-w-lg mb-10">
        {servicesIntro}
      </p>

      <div className="grid gap-5">
        {services.map((service, i) => (
          <div
            key={service.name}
            className="rounded-2xl bg-surface/60 border border-line p-6 sm:p-7 hover:border-accent/50 transition-colors"
          >
            <div className="flex items-start gap-4">
              <span className="font-mono text-xs text-accent bg-accent/10 border border-accent/20 rounded-lg px-2.5 py-1 shrink-0 mt-0.5">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <h3 className="font-display text-lg text-text mb-2">
                  {service.name}
                </h3>
                <p className="text-sm text-muted leading-relaxed max-w-2xl mb-4">
                  {service.description}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {service.items.map((item) => (
                    <li
                      key={item}
                      className="font-mono text-xs text-muted bg-bg/70 border border-line rounded-full px-3 py-1"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
