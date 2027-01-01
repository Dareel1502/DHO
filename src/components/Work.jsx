import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { projects } from "../content";
import AiSystemsShowcase from "./AiSystemsShowcase";

/* Loads every image inside src/assets, including subfolders (Vite) */
const assetImages = import.meta.glob("../assets/**/*.{webp,png,jpg,jpeg}", {
  eager: true,
  import: "default",
});

/* Sites that have a screenshot in src/assets */
const SCREENSHOTS = [
  "ritewaytitlepawn",
  "truevoltageal",
  "atlasroofingal",
  "titansoftimber",
  "burnettebuilds",
  "rigidexteriorsbhm",
  "flemingsclean",
  "benerinres",
  "prestigetireandautollc",
];

/* Projects to leave out of the showcase */
const HIDDEN = /culbert/i;
const visibleProjects = projects.filter(
  (p) => !HIDDEN.test(`${p.name} ${p.domain}`),
);

/* Time each website stays on screen */
const SLIDE_MS = 4500;

const STYLES = `
  @keyframes work-info { from { opacity: 0; transform: translateY(10px); } }
  @keyframes work-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .work-info { animation: work-info 0.5s ease-out both; }
  @media (prefers-reduced-motion: reduce) { .work-info { animation: none; } }
`;

function getImage(project) {
  const address = `${project.domain ?? ""} ${project.link ?? ""}`.toLowerCase();
  const match = SCREENSHOTS.find((site) => address.includes(`${site}.com`));
  const file = Object.keys(assetImages).find((path) =>
    path.toLowerCase().includes(`/${match}.`),
  );
  return file ? assetImages[file] : project.image;
}

export default function Work() {
  const ref = useReveal();
  const [active, setActive] = useState("All");
  const [index, setIndex] = useState(0);
  /* Autoplay waits while the visitor is on the info panel or dragging */
  const [paused, setPaused] = useState(false);
  const dragStart = useRef(null);

  /* Only show a filter if at least one project uses it */
  const filters = [
    "All",
    ...["Multi-Location SEO", "Service & Trades", "Consulting & Auto"].filter(
      (f) => visibleProjects.some((p) => p.category === f),
    ),
  ];

  const filtered =
    active === "All"
      ? visibleProjects
      : visibleProjects.filter((p) => p.category === active);

  const current = filtered[index] ?? filtered[0];

  /* Move forward or back, looping at either end */
  const step = (amount) =>
    setIndex((i) => (i + amount + filtered.length) % filtered.length);

  useEffect(() => {
    if (paused || filtered.length < 2) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % filtered.length),
      SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, filtered.length]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  /* Swipe with a finger, or click and drag with a mouse */
  const handlePointerDown = (e) => {
    /* Leave the View Website button clickable */
    if (e.button !== 0 || e.target.closest("a")) return;
    dragStart.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e) => {
    if (dragStart.current === null) return;
    const distance = e.clientX - dragStart.current;
    if (Math.abs(distance) > 50) step(distance > 0 ? -1 : 1);
    dragStart.current = null;
  };

  return (
    <section
      id="work"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="mb-10">
        <p className="font-mono text-xs text-accent mb-3">01 — Selected Work</p>
        <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
          Production Websites & Platforms
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-line">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setActive(f);
              setIndex(0);
            }}
            className={`font-mono text-xs px-4 py-2 rounded-full border transition-all ${
              active === f
                ? "bg-text text-bg border-text font-medium shadow-sm"
                : "bg-surface text-muted border-line hover:border-accent hover:text-accent"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <style>{STYLES}</style>

      {current && (
        <div
          className="max-w-5xl mx-auto"
          onKeyDown={handleKeyDown}
          aria-roledescription="carousel"
        >
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/30">
            {/* Browser bar */}
            <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-accent/70" />
                <span className="h-2 w-2 rounded-full bg-line" />
                <span className="h-2 w-2 rounded-full bg-line" />
              </div>
              <span className="truncate font-mono text-[11px] text-faint">
                {current.domain}
              </span>
            </div>

            <div
              className="relative touch-pan-y select-none cursor-grab active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => (dragStart.current = null)}
              onContextMenu={(e) => e.preventDefault()}
            >
              {/* Screenshots are stacked and fade into each other */}
              <div className="relative aspect-[1525/695]">
                {filtered.map((project) => (
                  <img
                    key={project.domain}
                    src={getImage(project)}
                    alt={`${project.name} website`}
                    aria-hidden={project !== current}
                    draggable={false}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 motion-reduce:transition-none ${
                      project === current ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>

              {/* Blurred strip on the image; sits below it on small screens */}
              <div
                className="relative bg-black/80 px-5 py-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-black/55 sm:px-7 sm:py-5 sm:backdrop-blur-md"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
              >
                <div
                  key={current.domain}
                  className="work-info flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-xl sm:text-2xl text-white">
                      {current.name}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-white/70">
                      {[current.category, ...(current.stack ?? []).slice(0, 3)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <a
                    href={current.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-accent hover:text-white sm:self-auto"
                  >
                    View Website
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </div>

            {/* Fills up until the next website */}
            <div className="h-0.5">
              {!paused && filtered.length > 1 && (
                <div
                  key={`${active}-${index}`}
                  className="h-full origin-left bg-accent"
                  style={{
                    animation: `work-progress ${SLIDE_MS}ms linear both`,
                  }}
                />
              )}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous project"
              className="p-2.5 rounded-full border border-line text-muted hover:text-accent hover:border-accent transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-mono text-xs text-muted">
              {filtered.indexOf(current) + 1} / {filtered.length}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next project"
              className="p-2.5 rounded-full border border-line text-muted hover:text-accent hover:border-accent transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* AI-powered systems (mobile native app + web app), separate from the website carousel and its filters */}
      <div className="max-w-5xl mx-auto mt-20 pt-16 border-t border-line">
        <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight mb-10">
          AI-Powered Systems
        </h2>
        <AiSystemsShowcase />
      </div>
    </section>
  );
}
