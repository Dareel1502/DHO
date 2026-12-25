import { ArrowDownRight, FileText } from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";

const HERO_HEADLINE =
  "Full-Stack Developer & AI Engineer building websites and AI tools that";
/* These words get the moving shine */
const HERO_HIGHLIGHT = "grow your business.";
const HERO_FOCUS =
  "I design, build and launch complete websites and web apps, then add AI to take care of the busy work. Helping businesses get more leads and save hours every week.";
const RESUME_URL = "/Daryl-Hans-Ocao-Resume.pdf";

/* Light streaks: horizontal position, start delay and speed */
const BEAMS = [
  { left: "8%", delay: "0s", duration: "6s" },
  { left: "22%", delay: "2.5s", duration: "8s" },
  { left: "38%", delay: "4.5s", duration: "7s" },
  { left: "63%", delay: "1.2s", duration: "9s" },
  { left: "79%", delay: "3.4s", duration: "6.5s" },
  { left: "92%", delay: "0.8s", duration: "7.5s" },
];

/* Animations for this section only */
const HERO_STYLES = `
  @keyframes hero-rise {
    from { opacity: 0; transform: translateY(28px); filter: blur(8px); }
    to { opacity: 1; transform: translateY(0); filter: blur(0); }
  }
  @keyframes hero-shine {
    from { background-position: 166.667% 0; }
    to { background-position: 0% 0; }
  }
  @keyframes hero-float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(60px, 40px) scale(1.25); }
  }
  @keyframes hero-beam {
    0% { top: -20%; opacity: 0; }
    15%, 75% { opacity: 0.7; }
    100% { top: 100%; opacity: 0; }
  }
  .hero-beam {
    position: absolute;
    top: -20%;
    width: 1px;
    height: 140px;
    opacity: 0;
    background: linear-gradient(to bottom, transparent, currentColor);
    animation: hero-beam linear infinite;
  }
  .hero-rise { animation: hero-rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .hero-word { display: inline-block; }
  .hero-shine {
    background-image: linear-gradient(110deg, currentColor 40%, #fff 50%, currentColor 60%);
    background-size: 250% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-bottom: 0.08em;
    animation:
      hero-rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both,
      hero-shine 3.5s linear 1.5s infinite;
  }
  .hero-float { animation: hero-float 9s ease-in-out infinite; }
  .hero-float-reverse { animation: hero-float 11s ease-in-out infinite reverse; }
  .hero-spotlight {
    background: radial-gradient(450px circle at var(--x, 50%) var(--y, 40%), currentColor, transparent 70%);
  }
  @media (prefers-reduced-motion: reduce) {
    .hero-rise, .hero-shine, .hero-float, .hero-float-reverse { animation: none; }
    .hero-beam { display: none; }
  }
`;

/* Each word rises into place slightly after the one before */
function Words({ text, start, className = "" }) {
  return text.split(" ").map((word, i) => (
    <span key={`${word}-${i}`}>
      <span
        className={`hero-word ${className || "hero-rise"}`}
        style={{
          animationDelay: className
            ? `${(start + i) * 70}ms, 1.5s`
            : `${(start + i) * 70}ms`,
        }}
      >
        {word}
      </span>{" "}
    </span>
  ));
}

export default function Hero() {
  const { open: openContactModal } = useContactModal();

  /* Moves the glow to the cursor without re-rendering */
  const handlePointerMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      className="relative flex min-h-svh items-center justify-center overflow-hidden border-b border-line/70 w-full bg-bg"
    >
      <style>{HERO_STYLES}</style>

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
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden text-accent"
      >
        {BEAMS.map((beam) => (
          <span
            key={beam.left}
            className="hero-beam"
            style={{
              left: beam.left,
              animationDelay: beam.delay,
              animationDuration: beam.duration,
            }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 text-accent opacity-[0.12] hero-spotlight"
      />

      <div
        aria-hidden="true"
        className="hero-float pointer-events-none absolute -top-16 left-1/4 z-0 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl hero-glow-primary"
      />
      <div
        aria-hidden="true"
        className="hero-float-reverse pointer-events-none absolute bottom-4 right-16 z-0 h-56 w-56 rounded-full blur-3xl hero-glow-secondary"
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 sm:px-10 py-24 text-center">
        <h1
          data-bot-spawn
          className="font-display font-medium text-3xl sm:text-5xl xl:text-[3.6rem] text-text tracking-tight leading-[1.08] mb-6"
        >
          <Words text={HERO_HEADLINE} start={0} />
          <span className="text-accent">
            <Words
              text={HERO_HIGHLIGHT}
              start={HERO_HEADLINE.split(" ").length}
              className="hero-shine"
            />
          </span>
        </h1>

        <p
          style={{ animationDelay: "1.1s" }}
          className="hero-rise text-muted text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-10"
        >
          {HERO_FOCUS}
        </p>

        <div
          style={{ animationDelay: "1.35s" }}
          className="hero-rise flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={openContactModal}
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent hover:text-white hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/30 transition-all"
          >
            Get in Touch
            <ArrowDownRight
              size={16}
              className="group-hover:-rotate-45 transition-transform"
            />
          </button>

          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-surface/95 backdrop-blur-sm border border-line text-text font-medium text-sm hover:border-accent hover:text-accent hover:-translate-y-0.5 transition-all"
          >
            <FileText size={15} />
            View Resume
          </a>
        </div>
      </div>
    </section>
  );
}
