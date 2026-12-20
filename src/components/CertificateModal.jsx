import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X } from "lucide-react";

export default function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    if (!certificate) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [certificate, onClose]);

  if (!certificate || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-surface border border-line shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] text-accent truncate">
              {certificate.issuer}
              {certificate.date ? ` · ${certificate.date}` : ""}
            </p>
            <h3 className="font-display text-base sm:text-lg text-text truncate">
              {certificate.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {certificate.image && (
              <a
                href={encodeURI(certificate.image)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-bg font-mono text-xs text-muted hover:border-accent hover:text-accent transition-colors"
              >
                Full Size
                <ExternalLink size={13} />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="p-1.5 rounded-lg border border-line bg-bg text-muted hover:border-accent hover:text-accent transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-surface-2 overflow-auto flex-1 flex items-center justify-center">
          {certificate.image ? (
            <img
              src={certificate.image}
              alt={certificate.title}
              onContextMenu={(e) => e.preventDefault()}
              draggable={false}
              className="max-h-[72vh] w-auto max-w-full object-contain rounded-xl border border-line bg-surface select-none"
            />
          ) : (
            <p className="font-mono text-xs text-muted">
              No image attached for this credential.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
