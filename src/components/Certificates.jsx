import { Award } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { certificates } from "../content";
import ProtectedImage from "./ProtectedImage";

export default function Certificates() {
  const ref = useReveal();

  return (
    <section
      id="certificates"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">05 — Credentials</p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Certificates & Academic Honors
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">
          {certificates.length} VERIFIED CREDENTIALS
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <div
            key={cert.name}
            className="group rounded-2xl bg-surface/65 border border-line overflow-hidden flex flex-col justify-between hover:border-accent/50 transition-colors"
          >
            <div>
              {cert.image && (
                <div className="border-b border-line bg-bg/80 overflow-hidden">
                  <ProtectedImage
                    src={cert.image}
                    alt={cert.name}
                    className="w-full aspect-[4/3] group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent bg-accent/10 border border-accent/25 rounded-full px-2.5 py-0.5">
                    <Award size={11} />
                    {cert.achievement}
                  </span>
                  <span className="font-mono text-xs text-faint">
                    {cert.date}
                  </span>
                </div>

                <h3 className="font-display text-lg text-text mb-2 leading-snug">
                  {cert.name}
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {cert.description}
                </p>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-line/60 bg-bg/40 flex items-center justify-between font-mono text-xs">
              <span className="text-muted truncate">{cert.issuer}</span>
              <span className="text-faint shrink-0">{cert.year}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
