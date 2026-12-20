import { profile } from "../content";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface/80 w-full">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-faint">
        <p>
          © {year} · {profile.name} · Engineered for Performance & Automation
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-line bg-surface text-muted hover:border-accent hover:text-accent transition-colors"
        >
          back to top ↑
        </a>
      </div>
    </footer>
  );
}
