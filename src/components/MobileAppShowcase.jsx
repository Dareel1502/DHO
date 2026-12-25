import { useEffect, useRef, useState } from "react";
import icon from "../assets/emarket-icon.png";
import customerScreen from "../assets/emarket.jpg";
import sellerScreen from "../assets/emarket-seller.jpg";
import riderScreen from "../assets/emarket-rider.jpg";

const PORTALS = [
  { role: "Customer", image: customerScreen, title: "Shop local stores" },
  { role: "Seller", image: sellerScreen, title: "Manage products and orders" },
  { role: "Rider", image: riderScreen, title: "Accept deliveries" },
];

const STACK = ["React Native", "TypeScript"];

/* Time each screen stays in front */
const SLIDE_MS = 3500;

/* Where a phone sits: 0 = front, 1 = right, 2 = left */
const POSITIONS = [
  "z-20 translate-x-0 scale-100 opacity-100",
  "z-10 translate-x-[58%] scale-[0.82] opacity-40",
  "z-10 -translate-x-[58%] scale-[0.82] opacity-40",
];

const STYLES = `
  @keyframes app-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

export default function MobileAppShowcase() {
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);

  /* Always rotating. Picking a screen restarts the timer from there. */
  useEffect(() => {
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % PORTALS.length),
      SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index]);

  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const distance = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 50) {
      setIndex(
        (i) => (i + (distance > 0 ? -1 : 1) + PORTALS.length) % PORTALS.length,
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
              eMarket
            </h3>
            <p className="font-mono text-xs text-muted">{STACK.join(" · ")}</p>
          </div>
        </div>

        <p className="mt-5 text-sm sm:text-base text-muted leading-relaxed">
          A local marketplace app with an AI assistant that suggests meals and
          the ingredients to buy.
        </p>

        <div className="mt-6 space-y-2">
          {PORTALS.map(({ role, title }, i) => (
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
                    animation: `app-progress ${SLIDE_MS}ms linear both`,
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Three phones share one grid cell and trade places */}
      <div
        className="grid justify-items-center touch-pan-y"
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={handleTouchEnd}
      >
        {PORTALS.map(({ role, image }, i) => (
          <div
            key={role}
            onClick={() => setIndex(i)}
            className={`col-start-1 row-start-1 w-[160px] sm:w-[220px] rounded-[2rem] border border-line bg-bg p-1.5 shadow-2xl transition-all duration-700 ease-in-out motion-reduce:transition-none ${
              POSITIONS[(i - index + PORTALS.length) % PORTALS.length]
            }`}
          >
            {/* The shorter frame crops the phone's status bar off the screenshot */}
            <img
              src={image}
              alt={`eMarket ${role.toLowerCase()} screen`}
              draggable={false}
              className="w-full aspect-[573/1218] rounded-[1.6rem] object-cover object-bottom"
            />
          </div>
        ))}
      </div>
    </article>
  );
}
