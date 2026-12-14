import { useEffect } from "react";
import { ArrowUpRight, Globe, X } from "lucide-react";
import ProtectedImage from "./ProtectedImage";

export default function ProjectModal({ project, anchorRect, onClose }) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const getModalStyle = () => {
    if (!anchorRect || typeof window === "undefined") {
      return {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "min(32rem, calc(100vw - 2rem))",
        maxHeight: "85vh",
      };
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 16;
    const modalWidth =
      vw < 640 ? vw - margin * 2 : Math.min(540, vw - margin * 2);

    const cardCenterX = anchorRect.left + anchorRect.width / 2;
    const clampedLeft = Math.max(
      margin,
      Math.min(vw - modalWidth - margin, cardCenterX - modalWidth / 2),
    );

    const estimatedHeight = 460;
    const clampedTop = Math.max(
      margin,
      Math.min(vh - estimatedHeight - margin, anchorRect.top),
    );

    return {
      position: "fixed",
      top: `${clampedTop}px`,
      left: `${clampedLeft}px`,
      width: `${modalWidth}px`,
      maxHeight: `${vh - clampedTop - margin}px`,
    };
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={getModalStyle()}
        className="bg-surface border border-line rounded-2xl overflow-y-auto shadow-2xl animate-pop-in"
      >
        <div className="relative">
          {project.image ? (
            <ProtectedImage
              src={project.image}
              alt={`${project.name} preview`}
              className="w-full aspect-video"
            />
          ) : (
            <div className="w-full p-8 bg-gradient-to-br from-bg via-surface to-bg border-b border-line">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-accent mb-2">
                <Globe size={13} />
                <span>{project.domain}</span>
              </div>
              <p className="font-display text-lg text-text max-w-sm">
                {project.tagline}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 bg-bg/80 backdrop-blur rounded-full p-1.5 text-text hover:text-accent transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-2 mb-2 font-mono text-xs text-faint">
            <span>{project.category}</span>
            <span>·</span>
            <span className="text-accent">{project.domain}</span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl text-text mb-3">
            {project.name}
          </h3>

          <p className="text-muted leading-relaxed mb-5">
            {project.description}
          </p>

          {project.stack?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-6">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs text-muted bg-bg border border-line rounded-full px-3 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors"
          >
            Visit Live Site
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
