import { ArrowDownRight, FileText } from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";

const HERO_HEADLINE =
  "Full-Stack Developer & AI Engineer building websites and AI tools that grow your business.";
const HERO_FOCUS =
  "I design, build and launch complete websites and web apps, then add AI to take care of the busy work. Helping businesses get more leads and save hours every week.";
const RESUME_URL = "/Daryl-Hans-Ocao-Resume.pdf";

export default function Hero() {
  const { open: openContactModal } = useContactModal();

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line/70 w-full bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hero-grid-bg"
        style={{
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, #000 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, #000 45%, transparent 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/4 z-0 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl hero-glow-primary"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-16 z-0 h-56 w-56 rounded-full blur-3xl hero-glow-secondary"
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 sm:px-10 pt-36 pb-28 sm:pt-48 sm:pb-40 text-center">
        <h1
          data-bot-spawn
          className="font-display font-medium text-3xl sm:text-5xl xl:text-[3.6rem] text-text tracking-tight leading-[1.08] mb-6"
        >
          {HERO_HEADLINE}
        </h1>

        <p className="text-muted text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-10">
          {HERO_FOCUS}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={openContactModal}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent hover:text-white transition-colors"
          >
            Get in Touch
            <ArrowDownRight size={16} />
          </button>

          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface/95 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
          >
            <FileText size={15} />
            View Resume
          </a>
        </div>
      </div>
    </section>
  );
}
