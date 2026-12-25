import { useEffect, useId, useState } from "react";
import { flushSync } from "react-dom";

const THEME_EVENT = "portfolio-theme-change";
const STORAGE_KEY = "portfolio_theme";

function readTheme() {
  if (typeof document === "undefined") return "dark";
  const current = document.documentElement.getAttribute("data-theme");
  return current === "light" || current === "dark" ? current : "dark";
}

function applyTheme(nextTheme) {
  const theme = nextTheme === "light" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;

  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // The active theme still changes even when localStorage is unavailable.
  }

  // Keep the desktop and mobile toggle instances synchronized.
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme } }));
}

/* Smooth page crossfade and a restrained sun/moon morph */
const TOGGLE_STYLES = `
  html.theme-fade::view-transition-old(root),
  html.theme-fade::view-transition-new(root) {
    animation-duration: 500ms;
    animation-timing-function: ease-in-out;
  }

  .tt-core, .tt-rays, .tt-bite {
    transform-box: view-box;
    transform-origin: 12px 12px;
    transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms;
  }
  [data-icon="sun"] .tt-core { transform: scale(0.45); }
  [data-icon="sun"] .tt-bite { transform: translate(12px, -12px); }
  [data-icon="moon"] .tt-rays { transform: rotate(-60deg) scale(0.5); opacity: 0; }

  @media (hover: hover) {
    .tt-button:hover [data-icon="sun"] .tt-rays { transform: rotate(45deg); }
    .tt-button:hover [data-icon="moon"] .tt-core,
    .tt-button:hover [data-icon="moon"] .tt-bite { transform: rotate(-15deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .tt-core, .tt-rays, .tt-bite { transition: none; }
  }
`;

/*
 * Crossfades the whole page from the old theme to the new one.
 * Browsers without View Transitions get a short CSS color transition,
 * and visitors who prefer reduced motion get an instant switch.
 */
function withThemeTransition(update) {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion) {
    update();
    return;
  }

  const root = document.documentElement;

  if (typeof document.startViewTransition !== "function") {
    root.classList.add("theme-transition");
    update();
    window.setTimeout(() => root.classList.remove("theme-transition"), 450);
    return;
  }

  // Ignore clicks while a fade is still running.
  if (root.classList.contains("theme-fade")) return;

  root.classList.add("theme-fade");
  document
    .startViewTransition(update)
    .finished.finally(() => root.classList.remove("theme-fade"));
}

export default function ThemeToggle({ expanded = false, compact = false }) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const handleThemeChange = (event) => {
      const nextTheme = event.detail?.theme;
      setTheme(nextTheme === "light" ? "light" : readTheme());
    };

    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      const nextTheme = event.newValue === "light" ? "light" : "dark";
      applyTheme(nextTheme);
      setTheme(nextTheme);
    };

    window.addEventListener(THEME_EVENT, handleThemeChange);
    window.addEventListener("storage", handleStorage);

    // Re-read the document attribute in case another toggle changed it
    // immediately before this component's effect was attached.
    setTheme(readTheme());

    return () => {
      window.removeEventListener(THEME_EVENT, handleThemeChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isDark = theme === "dark";
  const maskId = useId(); // unique for the desktop and mobile instances

  const toggleTheme = () => {
    const nextTheme = readTheme() === "dark" ? "light" : "dark";

    withThemeTransition(() => {
      applyTheme(nextTheme);
      // Render the new icon/label before the transition captures the page.
      flushSync(() => setTheme(nextTheme));
    });
  };

  return (
    <>
      <style>{TOGGLE_STYLES}</style>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={!isDark}
        title={isDark ? "Light mode" : "Dark mode"}
        className={`tt-button group flex items-center rounded-xl border border-line bg-surface text-muted hover:border-accent hover:text-accent hover:bg-accent/5 active:scale-[0.98] transition-all duration-300 motion-reduce:transform-none ${
          compact ? "p-1.5" : "w-full justify-between px-[14.5px] py-2.5"
        }`}
      >
        {!compact && (
          <span
            className={`font-mono text-xs text-text group-hover:text-accent whitespace-nowrap overflow-hidden transition-[max-width,opacity,color] duration-300 ease-out ${
              expanded
                ? "max-w-[10rem] opacity-100 delay-100"
                : "max-w-0 opacity-0"
            }`}
          >
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        )}

        {/* One SVG that morphs between sun and moon. */}
        <span className="relative block h-[17px] w-[17px] shrink-0 text-accent">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            data-icon={isDark ? "sun" : "moon"}
            className="overflow-visible"
            aria-hidden="true"
          >
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="24"
              height="24"
            >
              <rect width="24" height="24" fill="white" stroke="none" />
              <circle
                className="tt-bite"
                cx="17"
                cy="7"
                r="7"
                fill="black"
                stroke="none"
              />
            </mask>
            <g mask={`url(#${maskId})`}>
              <circle
                className="tt-core"
                cx="12"
                cy="12"
                r="9"
                fill="currentColor"
                stroke="none"
              />
            </g>
            <path
              className="tt-rays"
              d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
            />
          </svg>
        </span>
      </button>
    </>
  );
}
