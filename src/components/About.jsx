import { Code2, Cpu, Layers, ArrowUpRight, FileText } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { about, profile, techStack } from "../content";
import { useContactModal } from "../context/ContactModalContext";

export default function About() {
  const ref = useReveal();
  const { open: openContactModal } = useContactModal();

  return (
    <section
      id="about"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">06 — About Me</p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Engineering Philosophy & Background
          </h2>
        </div>
        <span className="font-mono text-xs text-faint">@{profile.handle}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Bento Card: Narrative & Competencies (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-surface/65 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="font-display text-xl sm:text-2xl text-text leading-snug">
              {about.intro}
            </p>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {about.overview}
            </p>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {about.competencies}
            </p>
          </div>

          <div className="pt-5 border-t border-line/60 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openContactModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors"
            >
              Work With Me
              <ArrowUpRight size={15} />
            </button>

            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-line bg-bg/80 text-text text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <FileText size={15} />
                View Resume
              </a>
            )}
          </div>
        </div>

        {/* Right Bento Card: Core Focus & Stack Snapshot (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-surface/65 border border-line p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span className="font-mono text-xs uppercase tracking-wider text-accent block">
              How I Build
            </span>

            <div className="rounded-xl bg-bg/80 border border-line p-4 flex items-start gap-3">
              <Code2 size={17} className="text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="font-mono text-xs text-text font-medium">
                  Clean, Maintainable Frontend
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Responsive interfaces engineered for fast load times, clear
                  hierarchy, and effortless mobile conversion.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-bg/80 border border-line p-4 flex items-start gap-3">
              <Layers size={17} className="text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="font-mono text-xs text-text font-medium">
                  Scalable Local SEO Architecture
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Structured service-area page systems, JSON-LD schema, and
                  clean domain/DNS setups.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-bg/80 border border-line p-4 flex items-start gap-3">
              <Cpu size={17} className="text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="font-mono text-xs text-text font-medium">
                  Hands-Off CRM & AI Workflows
                </h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Automated webhook pipelines, A2P-compliant SMS follow-ups, and
                  calendar booking flows.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-line/60">
            <span className="font-mono text-[10px] uppercase tracking-wider text-faint block mb-2.5">
              Core Technologies
            </span>
            <div className="flex flex-wrap gap-1.5">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] text-muted bg-bg/80 border border-line rounded-full px-3 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
