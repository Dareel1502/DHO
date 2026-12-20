import { useEffect, useState } from "react";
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

/*
 * Runs a theme change with a smooth crossfade.
 * 1) Browsers with the View Transitions API crossfade the whole page.
 * 2) Other browsers get a short CSS color transition (.theme-transition).
 * 3) Visitors who prefer reduced motion get an instant switch.
 */
function withThemeTransition(update) {
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion) {
    update();
    return;
  }

  if (typeof document.startViewTransition === "function") {
    document.startViewTransition(update);
    return;
  }

  const root = document.documentElement;
  root.classList.add("theme-transition");
  update();
  window.setTimeout(() => root.classList.remove("theme-transition"), 450);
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

  const toggleTheme = () => {
    const nextTheme = readTheme() === "dark" ? "light" : "dark";

    withThemeTransition(() => {
      applyTheme(nextTheme);
      // Render the new icon/label before the transition captures the page.
      flushSync(() => setTheme(nextTheme));
    });
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={!isDark}
      title={isDark ? "Light mode" : "Dark mode"}
      className={`group flex items-center rounded-xl border border-line bg-surface text-muted hover:border-accent hover:text-accent transition-colors ${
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

      {/* Both icons stay mounted so they can rotate/fade into each other. */}
      <span className="relative block h-[17px] w-[17px] shrink-0 text-accent">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute inset-0 transition-all duration-300 ease-out ${
            isDark
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 rotate-90 scale-50"
          }`}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute inset-0 transition-all duration-300 ease-out ${
            isDark
              ? "opacity-0 -rotate-90 scale-50"
              : "opacity-100 rotate-0 scale-100"
          }`}
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </span>
    </button>
  );
}
