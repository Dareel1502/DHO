import {
  ArrowDownRight,
  Calendar,
  Sparkles,
  Terminal,
  CheckCircle2,
  Cpu,
  Globe,
  FileText,
  Download,
} from "lucide-react";
import { profile, capabilities } from "../content";
import { useContactModal } from "../context/ContactModalContext";

export default function Hero() {
  const { open: openContactModal } = useContactModal();

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line/70 w-full bg-bg"
    >
      {/* Full-Bleed Architectural Grid (Dark vs Light colors via CSS vars) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hero-grid-bg"
        style={{
          maskImage:
            "radial-gradient(ellipse 95% 85% at 50% 45%, #000 55%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 95% 85% at 50% 45%, #000 55%, transparent 100%)",
        }}
      />

      {/* Full-Hero Gradient Wash (Dark vs Light colors via CSS vars) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-80"
        style={{
          background:
            "linear-gradient(135deg, var(--hero-glow-primary), transparent 45%, var(--hero-glow-secondary))",
        }}
      />

      {/* Wide Ambient Glows (Dark vs Light colors) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 z-0 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full blur-[140px] hero-glow-primary"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-12 z-0 h-96 w-96 rounded-full blur-[120px] hero-glow-secondary"
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="grid lg:grid-cols-12 gap-10 xl:gap-14 items-center">
          {/* Left Column: 7 cols */}
          <div className="lg:col-span-7">
            <div
              data-bot-spawn
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-surface/90 backdrop-blur-sm border border-line mb-7"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
              </span>
              <span className="font-mono text-xs text-muted">
                {profile.role}
              </span>
            </div>

            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {profile.name} · {profile.tagline}
            </p>

            <h1 className="font-display font-medium text-3xl sm:text-5xl xl:text-[3.6rem] text-text tracking-tight leading-[1.08] mb-6">
              {profile.headline}
            </h1>

            <p className="text-muted text-base sm:text-lg leading-relaxed max-w-3xl mb-8">
              {profile.focus}
            </p>

            <ul className="flex flex-wrap gap-2 mb-10">
              {capabilities.map((cap) => (
                <li
                  key={cap}
                  className="font-mono text-xs text-muted bg-surface/80 backdrop-blur-sm border border-line rounded-full px-4 py-1.5 hover:border-accent/50 hover:text-text transition-colors"
                >
                  {cap}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors"
              >
                <Sparkles size={15} />
                Explore Projects
              </a>

              <button
                type="button"
                onClick={openContactModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface/90 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
              >
                Get in Touch
                <ArrowDownRight size={16} />
              </button>

              {profile.calendlyUrl && (
                <a
                  href={profile.calendlyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-line text-muted text-sm hover:border-accent hover:text-accent transition-colors"
                >
                  <Calendar size={15} />
                  Book a Call
                </a>
              )}

              {/* View Resume in new tab */}
              <a
                href="/Ocao%20,%20Daryl%20Hans%20-%20Resume.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface/90 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <FileText size={15} />
                View Resume
              </a>

              {/* Direct PDF download */}
              <a
                href="/Ocao%20,%20Daryl%20Hans%20-%20Resume.pdf"
                download="Ocao , Daryl Hans - Resume.pdf"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-line text-muted text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <Download size={15} />
                Download CV
              </a>
            </div>
          </div>

          {/* Right Column: 5 cols */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-surface/85 backdrop-blur-md border border-line p-6 sm:p-7 shadow-2xl shadow-black/20 space-y-5">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-2 font-mono text-xs text-text">
                  <Terminal size={14} className="text-accent" />
                  <span>SYSTEM_ARCHITECTURE.SPEC</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 border border-accent/30 px-2.5 py-0.5 font-mono text-[10px] text-accent">
                  AVAILABLE FOR BUILDS
                </span>
              </div>

              <div className="space-y-3.5">
                <div className="rounded-xl bg-bg/90 border border-line p-4 flex items-start gap-3.5">
                  <Globe size={17} className="text-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono text-xs text-text font-medium">
                      01 · Programmatic Local SEO & Web UI
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      Multi-city landing architectures, JSON-LD schema,
                      sub-second LCP.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-bg/90 border border-line p-4 flex items-start gap-3.5">
                  <Cpu size={17} className="text-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono text-xs text-text font-medium">
                      02 · Inbound Webhooks & GHL Pipelines
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      Automated lead routing, AI qualification, and instant
                      SMS/email nurture.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-bg/90 border border-line p-4 flex items-start gap-3.5">
                  <CheckCircle2
                    size={17}
                    className="text-accent shrink-0 mt-0.5"
                  />
                  <div>
                    <p className="font-mono text-xs text-text font-medium">
                      03 · Carrier-Compliant A2P 10DLC & DNS
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      Zero-downtime Cloudflare migrations & verified SMS opt-in
                      compliance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-line flex items-center justify-between font-mono text-[11px] text-faint">
                <span>STACK: REACT · GHL · MAKE · N8N</span>
                <span className="text-accent">LATENCY {"<"} 40s LAUNCH</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
