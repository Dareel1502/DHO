import { useState } from "react";
import { Award, Eye } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { certificates } from "../content";
import CertificateModal from "./CertificateModal";

export default function Certificates() {
  const ref = useReveal();
  const [selected, setSelected] = useState(null);

  return (
    <section
      id="certificates"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">05 — Credentials</p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Certificates & Verified Training
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">
          CLICK ANY CERTIFICATE TO INSPECT
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <button
            key={cert.title}
            type="button"
            onClick={() => setSelected(cert)}
            className="group text-left rounded-2xl bg-surface/95 border border-line overflow-hidden flex flex-col justify-between hover:border-accent/60 transition-colors"
          >
            <div className="relative aspect-[4/3] w-full bg-surface-2 border-b border-line p-3 flex items-center justify-center overflow-hidden">
              {cert.image ? (
                <img
                  src={cert.image}
                  alt={cert.title}
                  loading="lazy"
                  onContextMenu={(e) => e.preventDefault()}
                  draggable={false}
                  className="max-h-full max-w-full object-contain rounded-lg select-none group-hover:scale-[1.02] transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-faint font-mono text-xs">
                  <Award size={24} className="text-accent" />
                  <span>Preview unavailable</span>
                </div>
              )}

              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 border border-line px-3 py-1 font-mono text-[10px] text-text group-hover:border-accent group-hover:text-accent transition-colors">
                <Eye size={12} />
                View
              </span>
            </div>

            <div className="p-5 space-y-1.5">
              <p className="font-mono text-[11px] text-accent">
                {cert.issuer}
                {cert.date ? ` · ${cert.date}` : ""}
              </p>
              <h3 className="font-display text-base sm:text-lg text-text leading-snug group-hover:text-accent transition-colors">
                {cert.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      <CertificateModal
        certificate={selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
