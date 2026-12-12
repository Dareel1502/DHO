import { ArrowDownRight, Calendar, FileText, Sparkles } from "lucide-react";
import { profile, capabilities } from "../content";
import { useContactModal } from "../context/ContactModalContext";

export default function Hero() {
  const { open: openContactModal } = useContactModal();

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line/60"
    >
      {/* Hero-Only Architectural Grid with Radial Edge Fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(128, 128, 128, 0.09) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(128, 128, 128, 0.09) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 40%, #000 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 40%, #000 45%, transparent 100%)",
        }}
      />

      {/* Subtle Ambient Accent & Depth Gradients (Hero-Only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 -z-10 h-80 w-80 rounded-full bg-accent/5 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-bg to-transparent"
      />

      {/* Main Hero Content */}
      <div className="max-w-content mx-auto px-6 pt-28 pb-20 sm:pt-36 sm:pb-28">
        {/* Availability & Role Badge (Bot Camouflage Anchor) */}
        <div
          data-bot-spawn
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/80 backdrop-blur-sm border border-line mb-7"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
          </span>
          <span className="font-mono text-xs text-muted">{profile.role}</span>
        </div>

        {/* Name & Headline */}
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
          {profile.name} · {profile.tagline}
        </p>

        <h1 className="font-display font-medium text-3xl sm:text-5xl lg:text-[3.25rem] text-text tracking-tight leading-[1.12] max-w-3xl mb-6">
          {profile.headline}
        </h1>

        <p className="text-muted text-base sm:text-lg leading-relaxed max-w-2xl mb-8">
          {profile.focus}
        </p>

        {/* Capability Pills */}
        <ul className="flex flex-wrap gap-2 mb-10">
          {capabilities.map((cap) => (
            <li
              key={cap}
              className="font-mono text-xs text-muted bg-surface/75 backdrop-blur-sm border border-line rounded-full px-3.5 py-1.5"
            >
              {cap}
            </li>
          ))}
        </ul>

        {/* Primary & Secondary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface/85 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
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

          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-line text-muted text-sm hover:border-accent hover:text-accent transition-colors"
            >
              <FileText size={15} />
              Resume
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
