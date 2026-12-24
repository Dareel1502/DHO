import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { projects } from "../content";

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
  const [drag, setDrag] = useState(0);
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

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  /* Swipe with a finger, or click and drag with a mouse */
  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    dragStart.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (dragStart.current !== null) setDrag(e.clientX - dragStart.current);
  };

  const handlePointerUp = (e) => {
    if (dragStart.current === null) return;
    const distance = e.clientX - dragStart.current;
    if (Math.abs(distance) > 50) step(distance > 0 ? -1 : 1);
    handlePointerCancel();
  };

  const handlePointerCancel = () => {
    dragStart.current = null;
    setDrag(0);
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

      {current && (
        <div
          className="max-w-5xl mx-auto"
          onKeyDown={handleKeyDown}
          aria-roledescription="carousel"
        >
          <div
            className="overflow-hidden rounded-2xl shadow-2xl shadow-black/30 touch-pan-y select-none cursor-grab active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div
              className={`flex ${drag ? "" : "transition-transform duration-500 ease-out"}`}
              style={{
                transform: `translateX(calc(${-filtered.indexOf(current) * 100}% + ${drag}px))`,
              }}
            >
              {filtered.map((project) => (
                <img
                  key={project.domain}
                  src={getImage(project)}
                  alt={`${project.name} website`}
                  draggable={false}
                  className="w-full shrink-0 aspect-[1525/695] object-cover object-top bg-surface"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mt-6">
            <div aria-live="polite">
              <h3 className="font-display text-2xl sm:text-3xl text-text tracking-tight">
                {current.name}
              </h3>
              {current.stack?.length > 0 && (
                <p className="font-mono text-xs text-muted mt-2 leading-relaxed">
                  {current.stack.join(" · ")}
                </p>
              )}
              <a
                href={current.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent hover:text-white transition-colors"
              >
                View Website
                <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous project"
                className="p-3 rounded-full border border-line text-muted hover:text-accent hover:border-accent transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="font-mono text-xs text-muted">
                {filtered.indexOf(current) + 1} / {filtered.length}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next project"
                className="p-3 rounded-full border border-line text-muted hover:text-accent hover:border-accent transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
