import { useEffect, useState } from "react";
import { Smartphone, Globe } from "lucide-react";
import MobileAppShowcase from "./MobileAppShowcase";
import SlotrrShowcase from "./SlotrrShowcase";

const TABS = [
  { id: "mobile", label: "Mobile Native App", icon: Smartphone },
  { id: "web", label: "Web App", icon: Globe },
];

/* Time each tab stays on screen before switching to the next one */
const TAB_MS = 11000;

const STYLES = `
  @keyframes ai-fade { from { opacity: 0; transform: translateY(10px); } }
  @keyframes ai-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .ai-fade { animation: ai-fade 0.5s ease-out both; }
  @media (prefers-reduced-motion: reduce) { .ai-fade { animation: none; } }
`;

export default function AiSystemsShowcase() {
  const [active, setActive] = useState("mobile");
  /* Autoplay waits while the visitor is hovering or using the block */
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setTimeout(
      () => setActive((tab) => (tab === "mobile" ? "web" : "mobile")),
      TAB_MS,
    );
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <style>{STYLES}</style>

      <div
        role="tablist"
        aria-label="AI-powered systems"
        className="mb-3 flex flex-wrap items-center gap-2"
      >
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active === id}
            onClick={() => setActive(id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-all ${
              active === id
                ? "border-text bg-text font-medium text-bg shadow-sm"
                : "border-line bg-surface text-muted hover:border-accent hover:text-accent"
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Fills up until the next tab */}
      <div className="mb-8 h-0.5 overflow-hidden rounded-full bg-line/60">
        {!paused && (
          <div
            key={active}
            className="h-full origin-left bg-accent"
            style={{ animation: `ai-progress ${TAB_MS}ms linear both` }}
          />
        )}
      </div>

      <div key={active} className="ai-fade" role="tabpanel">
        {active === "mobile" ? <MobileAppShowcase /> : <SlotrrShowcase />}
      </div>
    </div>
  );
}
