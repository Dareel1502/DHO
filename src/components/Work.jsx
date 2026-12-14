import { useMemo, useState } from "react";
import { ArrowUpRight, Globe, Layers } from "lucide-react";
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
      className="reveal max-w-content mx-auto px-6 py-20 sm:py-28 border-t border-line"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs text-accent mb-3">
            01 — Selected Work
          </p>
          <h2 className="font-display font-medium text-2xl sm:text-3xl text-text">
            Production Websites & Platforms
          </h2>
        </div>
        <p className="font-mono text-xs text-faint">
          {filtered.length} live{" "}
          {filtered.length === 1 ? "deployment" : "deployments"}
        </p>
      </div>

      <p className="text-muted leading-relaxed max-w-xl mb-8">
        Engineered for speed, local search dominance, and automated lead
        conversion. Select any build to inspect its architecture or visit the
        live site.
      </p>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-10">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActive(f)}
            className={`font-mono text-xs px-4 py-2 rounded-full border transition-colors ${
              active === f
                ? "bg-text text-bg border-text"
                : "bg-surface/50 text-muted border-line hover:border-accent hover:text-accent"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Modern Browser-Framed Project Cards */}
      <div className="grid sm:grid-cols-2 gap-6">
        {filtered.map((project, idx) => {
          const isSelected = selected?.domain === project.domain;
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
              className={`group text-left rounded-2xl bg-surface/60 border overflow-hidden transition-all duration-300 flex flex-col cursor-pointer ${
                isSelected
                  ? "border-accent ring-1 ring-accent/40"
                  : "border-line hover:border-accent/60 hover:-translate-y-0.5"
              }`}
            >
              {/* Browser Top Chrome Bar */}
              <div className="px-4 py-2.5 bg-surface border-b border-line flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-line group-hover:bg-accent/60 transition-colors" />
                  <span className="w-2.5 h-2.5 rounded-full bg-line" />
                  <span className="w-2.5 h-2.5 rounded-full bg-line" />
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-bg/80 border border-line/70 font-mono text-[11px] text-muted truncate max-w-[210px]">
                  <Globe size={11} className="text-accent shrink-0" />
                  <span className="truncate">{project.domain}</span>
                </div>

                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Open ${project.name} in new tab`}
                  className="p-1 rounded-md text-faint hover:text-accent transition-colors shrink-0"
                >
                  <ArrowUpRight size={15} />
                </a>
              </div>

              {/* Architectural Preview Canvas */}
              {project.image ? (
                <div
                  className="aspect-[16/9] bg-cover bg-center border-b border-line group-hover:scale-[1.02] transition-transform duration-300"
                  style={{ backgroundImage: `url(${project.image})` }}
                />
              ) : (
                <div className="relative p-5 bg-gradient-to-br from-bg via-surface to-bg border-b border-line overflow-hidden">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20">
                      <Layers size={11} />
                      {project.category}
                    </span>
                    <span className="font-mono text-[11px] text-faint">
                      #{String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="font-display text-sm text-text/90 leading-snug line-clamp-2">
                    {project.tagline}
                  </p>
                </div>
              )}

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg text-text group-hover:text-accent transition-colors mb-1.5">
                    {project.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                    {project.description}
                  </p>
                </div>

                {project.stack?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line/60">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[10px] text-faint bg-bg/70 border border-line rounded-md px-2 py-0.5"
                      >
                        {tech}
                      </span>
                    ))}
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
