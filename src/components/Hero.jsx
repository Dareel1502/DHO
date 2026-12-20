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
import { profile } from "../content";
import { useContactModal } from "../context/ContactModalContext";

/* Hero copy: one clear identity, in plain language (no tech-stack names). */
const HERO_ROLE = "Full-Stack Developer & AI Engineer";
const HERO_TAGLINE = "Full-Stack & AI Engineering";
const HERO_HEADLINE =
  "Full-Stack Developer & AI Engineer building websites and AI tools that grow your business.";
const HERO_FOCUS =
  "I design, build and launch complete websites and web apps, then add AI to take care of the busy work. 4+ years helping businesses get more leads and save hours every week.";
const HERO_CAPABILITIES = [
  "Websites & Web Apps",
  "AI Automation",
  "AI-Powered Outreach",
  "Automatic Lead Follow-Up",
];
const RESUME_URL = "/Daryl-Hans-Ocao-Resume.pdf";
const RESUME_DOWNLOAD_NAME = "Daryl Hans Ocao - Resume.pdf";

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

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="grid lg:grid-cols-12 gap-10 xl:gap-14 items-center">
          <div className="lg:col-span-7">
            <div
              data-bot-spawn
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-surface/95 backdrop-blur-sm border border-line mb-7"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
              </span>
              <span className="font-mono text-xs text-muted">{HERO_ROLE}</span>
            </div>

            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {profile.name} · {HERO_TAGLINE}
            </p>

            <h1 className="font-display font-medium text-3xl sm:text-5xl xl:text-[3.6rem] text-text tracking-tight leading-[1.08] mb-6">
              {HERO_HEADLINE}
            </h1>

            <p className="text-muted text-base sm:text-lg leading-relaxed max-w-3xl mb-8">
              {HERO_FOCUS}
            </p>

            <ul className="flex flex-wrap gap-2 mb-10">
              {HERO_CAPABILITIES.map((cap) => (
                <li
                  key={cap}
                  className="font-mono text-xs text-muted bg-surface/95 backdrop-blur-sm border border-line rounded-full px-4 py-1.5 hover:border-accent/50 hover:text-text transition-colors"
                >
                  {cap}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent hover:text-white transition-colors"
              >
                <Sparkles size={15} />
                Explore Projects
              </a>

              <button
                type="button"
                onClick={openContactModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface/95 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
              >
                Let&apos;s Work Together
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

              <a
                href={RESUME_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface/95 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <FileText size={15} />
                View Resume
              </a>

              <a
                href={RESUME_URL}
                download={RESUME_DOWNLOAD_NAME}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-line text-muted text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <Download size={15} />
                Download CV
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-surface/95 backdrop-blur-md border border-line p-6 sm:p-7 shadow-2xl shadow-black/20 space-y-5">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-2 font-mono text-xs text-text">
                  <Terminal size={14} className="text-accent" />
                  <span>WHAT_I_BUILD.SPEC</span>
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
                      01 · Websites & Web Apps
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      Complete, fast websites and web apps built from start to
                      finish. 10+ launched for real businesses.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-bg/90 border border-line p-4 flex items-start gap-3.5">
                  <Cpu size={17} className="text-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono text-xs text-text font-medium">
                      02 · AI That Does the Busy Work
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      AI that messages 100–500 prospects at once, with response
                      rates up to 30%, and builds a live website in under 40
                      seconds.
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
                      03 · Automatic Lead Follow-Up
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-1 leading-relaxed">
                      Every new lead gets a reply by text and email right away,
                      cutting manual work by 55% for clients.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-line flex items-center justify-between font-mono text-[11px] text-faint">
                <span>4+ YEARS EXPERIENCE</span>
                <span className="text-accent">SITE LIVE IN {"<"} 40s</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
