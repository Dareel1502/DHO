import { useMemo, useState } from "react";
import { ArrowUpRight, Globe, Layers, Eye } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { projects } from "../content";
import ProjectModal from "./ProjectModal";

const filters = [
  "All",
  "Multi-Location SEO",
  "Service & Trades",
  "Consulting & Auto",
];

export default function Work() {
  const ref = useReveal();
  const [active, setActive] = useState("All");
  const [selected, setSelected] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);

  const filtered = useMemo(
    () =>
      active === "All"
        ? projects
        : projects.filter((p) => p.category === active),
    [active],
  );

  const handleOpenProject = (project, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setAnchorRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
    setSelected(project);
  };

  const handleCloseProject = () => {
    setSelected(null);
    setAnchorRect(null);
  };

  return (
    <section
      id="work"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      {/* Full-Width Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="font-mono text-xs text-accent mb-3">
            01 — Selected Work
          </p>
          <h2 className="font-display font-medium text-2xl sm:text-4xl text-text tracking-tight">
            Production Websites & Platforms
          </h2>
        </div>

        <div className="flex flex-col lg:items-end gap-2">
          <p className="text-sm text-muted max-w-xl lg:text-right leading-relaxed">
            Engineered for speed, local search dominance, and automated lead
            conversion. Click any card to inspect architecture.
          </p>
          <span className="font-mono text-xs text-accent">
            Showing {filtered.length} of {projects.length} live deployments
          </span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-line/60">
        {filters.map((f) => {
          const isCurrent = active === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setActive(f)}
              className={`font-mono text-xs px-4 py-2 rounded-full border transition-all ${
                isCurrent
                  ? "bg-text text-bg border-text font-medium shadow-sm"
                  : "bg-surface/60 text-muted border-line hover:border-accent hover:text-accent"
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Wide 3-Column Architectural Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((project, idx) => {
          const isSelected = selected?.domain === project.domain;
          const isFeatured = active === "All" && idx === 0;

          return (
            <div
              key={project.domain}
              onClick={(e) => handleOpenProject(project, e)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenProject(project, e);
                }
              }}
              className={`group text-left rounded-2xl bg-surface/65 border overflow-hidden transition-all duration-300 flex flex-col cursor-pointer ${
                isFeatured ? "md:col-span-2 xl:col-span-3" : ""
              } ${
                isSelected
                  ? "border-accent ring-1 ring-accent/40"
                  : "border-line hover:border-accent/60 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40"
              }`}
            >
              {/* Browser Top Chrome Bar */}
              <div className="px-4 py-2.5 bg-surface border-b border-line flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-line group-hover:bg-accent transition-colors" />
                  <span className="w-2.5 h-2.5 rounded-full bg-line" />
                  <span className="w-2.5 h-2.5 rounded-full bg-line" />
                  {isFeatured && (
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-accent bg-accent/10 border border-accent/25 rounded px-2 py-0.5">
                      Flagship Architecture
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-bg/90 border border-line/80 font-mono text-[11px] text-muted truncate max-w-[230px]">
                  <Globe size={11} className="text-accent shrink-0" />
                  <span className="truncate">{project.domain}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-faint group-hover:text-accent transition-colors">
                    <Eye size={12} />
                    Inspect
                  </span>
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Open ${project.name} in new tab`}
                    className="p-1 rounded-md text-faint hover:text-accent transition-colors"
                  >
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              {/* Architectural Blueprint Banner */}
              {project.image ? (
                <div
                  className="aspect-[16/9] bg-cover bg-center border-b border-line group-hover:scale-[1.015] transition-transform duration-300"
                  style={{ backgroundImage: `url(${project.image})` }}
                />
              ) : (
                <div className="relative p-6 bg-gradient-to-br from-bg via-surface to-bg border-b border-line overflow-hidden">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20">
                      <Layers size={11} />
                      {project.category}
                    </span>
                    <span className="font-mono text-[11px] text-faint">
                      BUILD #{String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p
                    className={`font-display text-text/95 leading-snug ${
                      isFeatured
                        ? "text-lg sm:text-2xl max-w-4xl"
                        : "text-sm sm:text-base line-clamp-2"
                    }`}
                  >
                    {project.tagline}
                  </p>
                </div>
              )}

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <h3 className="font-display text-lg sm:text-xl text-text group-hover:text-accent transition-colors mb-2">
                    {project.name}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm text-muted leading-relaxed ${
                      isFeatured ? "max-w-4xl" : "line-clamp-3"
                    }`}
                  >
                    {project.description}
                  </p>
                </div>

                {project.stack?.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line/60">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] text-muted bg-bg/80 border border-line rounded-md px-2.5 py-0.5"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                      View Details →
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ProjectModal
        project={selected}
        anchorRect={anchorRect}
        onClose={handleCloseProject}
      />
    </section>
  );
}
