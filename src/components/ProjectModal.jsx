import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Globe, Layers, X } from "lucide-react";
import ProtectedImage from "./ProtectedImage";

export default function ProjectModal({ project, anchorRect, onClose }) {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [project, onClose]);

  if (!project || typeof document === "undefined") return null;

  const getModalStyle = () => {
    const vw = viewport.width;
    const vh = viewport.height;
    const margin = 16;

    if (!anchorRect || vw < 640) {
      return {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: `min(34rem, ${vw - margin * 2}px)`,
        maxHeight: `${vh - margin * 2}px`,
      };
    }

    // Match the clicked card's width (slightly expanded up to 560px) and align directly over it
    const modalWidth = Math.min(
      Math.max(anchorRect.width + 24, 460),
      Math.min(560, vw - margin * 2),
    );

    const cardCenterX = anchorRect.left + anchorRect.width / 2;
    const clampedLeft = Math.max(
      margin,
      Math.min(vw - modalWidth - margin, cardCenterX - modalWidth / 2),
    );

    // Keep the top aligned with the card, shifting upward only if needed so the full card fits on screen
    const maxModalHeight = Math.min(540, vh - margin * 2);
    const clampedTop = Math.max(
      margin,
      Math.min(vh - maxModalHeight - margin, anchorRect.top - 12),
    );

    return {
      position: "fixed",
      top: `${clampedTop}px`,
      left: `${clampedLeft}px`,
      width: `${modalWidth}px`,
      maxHeight: `${vh - clampedTop - margin}px`,
    };
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={getModalStyle()}
        className="bg-surface border border-accent/50 rounded-2xl overflow-y-auto shadow-2xl shadow-black/80"
      >
        {/* Browser Chrome Header */}
        <div className="sticky top-0 z-10 px-4 py-3 bg-surface/95 backdrop-blur border-b border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-accent/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-line" />
            <span className="w-2.5 h-2.5 rounded-full bg-line" />
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-bg border border-line font-mono text-[11px] text-accent truncate max-w-[260px]">
            <Globe size={11} className="shrink-0" />
            <span className="truncate">{project.domain}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="p-1.5 rounded-lg bg-bg border border-line text-muted hover:text-accent hover:border-accent transition-colors shrink-0"
          >
            <X size={15} />
          </button>
        </div>

        {/* Hero / Preview Banner */}
        {project.image ? (
          <ProtectedImage
            src={project.image}
            alt={`${project.name} preview`}
            className="w-full aspect-video border-b border-line"
          />
        ) : (
          <div className="w-full p-6 sm:p-7 bg-gradient-to-br from-bg via-surface to-bg border-b border-line">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20 mb-3">
              <Layers size={11} />
              <span>{project.category}</span>
            </div>
            <p className="font-display text-lg sm:text-xl text-text leading-snug">
              {project.tagline}
            </p>
          </div>
        )}

        {/* Details Body */}
        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <h3 className="font-display text-xl sm:text-2xl text-text mb-2">
              {project.name}
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              {project.description}
            </p>
          </div>

          {project.stack?.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-faint">
                Architecture & Stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs text-muted bg-bg border border-line rounded-lg px-2.5 py-1"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-line/70">
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors"
            >
              Visit Live Site
              <ArrowUpRight size={16} />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="font-mono text-xs text-muted hover:text-text px-3 py-2"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
