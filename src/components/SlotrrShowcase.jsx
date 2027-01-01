import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import icon from "../assets/slotrr-icon.png";
import phoneScreen from "../assets/slotrr-phone.png";
import desktopScreen from "../assets/slotrr-desktop.png";

const LINK = "https://slotrr.vercel.app/";

const SCREENS = [
  {
    role: "On your phone",
    title: "Request a booking in minutes",
    image: phoneScreen,
    kind: "phone",
  },
  {
    role: "On desktop",
    title: "See real open dates",
    image: desktopScreen,
    kind: "browser",
  },
];

const STACK = ["Web App", "AI Assistant"];

/* Time each screen stays in front */
const SLIDE_MS = 3500;

/* Where a device sits: front, or tucked behind to the side */
const FRONT = "z-20 translate-x-0 scale-100 opacity-100";
const BACK = {
  phone: "z-10 translate-x-[100%] scale-[0.82] opacity-40",
  browser: "z-10 translate-x-[38%] scale-[0.82] opacity-40",
};

const STYLES = `
  @keyframes slotrr-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

export default function SlotrrShowcase() {
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);

  /* Always rotating. Picking a screen restarts the timer from there. */
  useEffect(() => {
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % SCREENS.length),
      SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index]);

  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const distance = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 50) {
      setIndex(
        (i) => (i + (distance > 0 ? -1 : 1) + SCREENS.length) % SCREENS.length,
      );
    }
    touchStart.current = null;
  };

  return (
    <article className="grid items-center gap-8 overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-8 md:grid-cols-[0.9fr_1.1fr]">
      <style>{STYLES}</style>

      <div>
        <div className="flex items-center gap-4">
          <img src={icon} alt="" className="h-14 w-14 rounded-[22%]" />
          <div>
            <h3 className="font-display text-2xl sm:text-3xl text-text">
              Slotrr
            </h3>
            <p className="font-mono text-xs text-muted">{STACK.join(" · ")}</p>
          </div>
        </div>

        <p className="mt-5 text-sm sm:text-base text-muted leading-relaxed">
          AI-powered event scheduling. Clients see which dates are open, pick a
          package and send a booking request, with an AI assistant to answer
          questions along the way.
        </p>

        <div className="mt-6 space-y-2">
          {SCREENS.map(({ role, title }, i) => (
            <button
              key={role}
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              className={`relative block w-full overflow-hidden rounded-xl border px-4 py-3 text-left transition-colors duration-300 ${
                i === index
                  ? "border-line bg-bg"
                  : "border-transparent hover:bg-bg/50"
              }`}
            >
              <span
                className={`block font-mono text-[11px] ${i === index ? "text-accent" : "text-faint"}`}
              >
                {role}
              </span>
              <span
                className={`block font-display text-lg ${i === index ? "text-text" : "text-muted"}`}
              >
                {title}
              </span>
              {/* Fills up until the next screen */}
              {i === index && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
                  style={{
                    animation: `slotrr-progress ${SLIDE_MS}ms linear both`,
                  }}
                />
              )}
            </button>
          ))}
        </div>

        <a
          href={LINK}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-text px-5 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent hover:text-white"
        >
          View Web App
          <ArrowUpRight size={16} />
        </a>
      </div>

      {/* The phone and the desktop view share one grid cell and trade places */}
      <div
        className="grid items-center justify-items-center touch-pan-y"
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={handleTouchEnd}
      >
        {SCREENS.map(({ role, image, kind }, i) => {
          const position = i === index ? FRONT : BACK[kind];

          if (kind === "phone") {
            return (
              <div
                key={role}
                onClick={() => setIndex(i)}
                className={`col-start-1 row-start-1 w-[160px] sm:w-[220px] rounded-[2rem] border border-line bg-bg p-1.5 shadow-2xl transition-all duration-700 ease-in-out motion-reduce:transition-none ${position}`}
              >
                <img
                  src={image}
                  alt="Slotrr on a phone"
                  draggable={false}
                  className="w-full aspect-[330/639] rounded-[1.6rem] object-cover object-top"
                />
              </div>
            );
          }

          return (
            <div
              key={role}
              onClick={() => setIndex(i)}
              className={`col-start-1 row-start-1 w-[250px] sm:w-[400px] overflow-hidden rounded-xl border border-line bg-bg shadow-2xl transition-all duration-700 ease-in-out motion-reduce:transition-none ${position}`}
            >
              <div className="flex items-center gap-2 border-b border-line px-3 py-2">
                <div className="flex gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
                  <span className="h-1.5 w-1.5 rounded-full bg-line" />
                  <span className="h-1.5 w-1.5 rounded-full bg-line" />
                </div>
                <span className="truncate font-mono text-[10px] text-faint">
                  slotrr.vercel.app
                </span>
              </div>
              <img
                src={image}
                alt="Slotrr on a desktop browser"
                draggable={false}
                className="w-full aspect-[1900/911] object-cover object-top"
              />
            </div>
          );
        })}
      </div>
    </article>
  );
}
