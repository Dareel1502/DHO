import { useReveal } from "../hooks/useReveal";
import { stats } from "../content";

export default function Stats() {
  const ref = useReveal();

  return (
    <section
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-surface/60 border border-line p-6 sm:p-7 flex items-center justify-between hover:border-accent/50 transition-colors"
          >
            <div>
              <p className="font-display text-3xl sm:text-4xl xl:text-5xl text-text tracking-tight">
                {stat.value}
              </p>
              <p className="font-mono text-xs text-muted uppercase tracking-wider mt-1.5">
                {stat.label}
              </p>
            </div>
            <span className="font-mono text-xs text-faint border border-line bg-bg/80 rounded-lg px-3 py-1">
              0{idx + 1}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
