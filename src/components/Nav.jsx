import { useEffect, useState } from "react";
import {
  Menu,
  X,
  User,
  Briefcase,
  Wrench,
  FolderGit2,
  Award,
  MessageSquareQuote,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { profile } from "../content";
import { useContactModal } from "../context/ContactModalContext";
import ThemeToggle from "./ThemeToggle";

const links = [
  {
    href: "#work",
    id: "work",
    label: "Projects",
    index: "01",
    icon: FolderGit2,
  },
  {
    href: "#services",
    id: "services",
    label: "Services",
    index: "02",
    icon: Wrench,
  },
  {
    href: "#experience",
    id: "experience",
    label: "Experience",
    index: "03",
    icon: Briefcase,
  },
  {
    href: "#testimonials",
    id: "testimonials",
    label: "Testimonials",
    index: "04",
    icon: MessageSquareQuote,
  },
  {
    href: "#certificates",
    id: "certificates",
    label: "Certificates",
    index: "05",
    icon: Award,
  },
  { href: "#about", id: "about", label: "About Me", index: "06", icon: User },
  {
    href: "#contact",
    id: "contact",
    label: "Contact",
    index: "07",
    icon: Mail,
  },
];

export default function Nav() {
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("top");
  const { open: openContactModal } = useContactModal();

  useEffect(() => {
    const handleScroll = () => {
      const mid = window.innerHeight * 0.38;
      let current = "top";

      for (const link of links) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= 120) {
          current = link.id;
        }
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`hidden md:flex flex-col fixed inset-y-0 left-0 z-40 overflow-hidden bg-bg/95 backdrop-blur-md border-r border-line transition-[width,box-shadow] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          expanded ? "w-64 shadow-2xl shadow-black/20" : "w-16 shadow-none"
        }`}
      >
        <a
          href="#top"
          aria-label={profile.name}
          className="relative flex items-center h-20 shrink-0 overflow-hidden border-b border-line transition-colors hover:bg-surface/80"
        >
          {/* Collapsed monogram */}
          <span
            className={`absolute inset-y-0 left-0 w-16 flex items-center justify-center font-display text-sm font-semibold tracking-wider text-text transition-opacity duration-200 ${
              expanded ? "opacity-0" : "opacity-100 delay-100"
            }`}
          >
            DHO
          </span>

          {/* Expanded full name */}
          <span
            className={`absolute left-6 font-display text-lg text-text whitespace-nowrap transition-[opacity,transform] duration-300 ease-out ${
              expanded
                ? "opacity-100 translate-x-0 delay-100"
                : "opacity-0 -translate-x-2"
            }`}
          >
            {profile.name}
          </span>

          {/* Status dot (outer span fades, inner span pulses) */}
          <span
            className={`absolute right-6 transition-opacity duration-300 ${
              expanded ? "opacity-100 delay-150" : "opacity-0"
            }`}
          >
            <span className="block h-2 w-2 rounded-full bg-accent animate-pulse" />
          </span>
        </a>

        <ul className="flex-1 flex flex-col gap-1.5 px-2 py-5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = activeId === link.id;

            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`relative flex items-center rounded-xl py-2.5 px-[14.5px] border transition-colors duration-200 ${
                    isActive
                      ? "bg-surface text-text border-line"
                      : "text-muted hover:text-text hover:bg-surface border-transparent"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-accent" />
                  )}
                  <span
                    className={`font-mono text-[11px] text-center shrink-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-out ${
                      expanded
                        ? "max-w-[1.25rem] mr-3 opacity-100 delay-75"
                        : "max-w-0 mr-0 opacity-0"
                    } ${isActive ? "text-accent" : "text-faint"}`}
                  >
                    {link.index}
                  </span>
                  <Icon
                    size={17}
                    className={`shrink-0 transition-colors ${
                      isActive ? "text-accent" : ""
                    }`}
                  />
                  <span
                    className={`text-sm whitespace-nowrap overflow-hidden transition-[max-width,opacity,margin] duration-300 ease-out ${
                      expanded
                        ? "max-w-[9.5rem] ml-3 opacity-100 delay-100"
                        : "max-w-0 ml-0 opacity-0"
                    }`}
                  >
                    {link.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="p-2 border-t border-line space-y-2">
          <ThemeToggle expanded={expanded} />
          <button
            type="button"
            onClick={openContactModal}
            aria-label="Start a Project"
            title="Start a Project"
            className="w-full flex items-center justify-between rounded-xl bg-surface border border-line text-text hover:border-accent hover:text-accent transition-colors py-2.5 px-[14.5px]"
          >
            <span
              className={`font-mono text-xs whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-300 ease-out ${
                expanded
                  ? "max-w-[10rem] opacity-100 delay-100"
                  : "max-w-0 opacity-0"
              }`}
            >
              Start a Project
            </span>
            <ArrowUpRight size={17} className="text-accent shrink-0" />
          </button>
        </div>
      </aside>

      <header
        className={`md:hidden fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          mobileOpen
            ? "bg-bg border-b border-line"
            : "bg-bg/95 backdrop-blur-md border-b border-line"
        }`}
      >
        <nav className="flex items-center justify-between px-6 py-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-lg text-text"
          >
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span>{profile.name}</span>
          </a>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="relative h-[34px] w-[34px] rounded-lg border border-line bg-surface text-text transition-colors hover:border-accent hover:text-accent"
            >
              <Menu
                size={20}
                className={`absolute inset-0 m-auto transition-all duration-300 ${
                  mobileOpen
                    ? "opacity-0 rotate-90 scale-50"
                    : "opacity-100 rotate-0 scale-100"
                }`}
              />
              <X
                size={20}
                className={`absolute inset-0 m-auto transition-all duration-300 ${
                  mobileOpen
                    ? "opacity-100 rotate-0 scale-100"
                    : "opacity-0 -rotate-90 scale-50"
                }`}
              />
            </button>
          </div>
        </nav>

        <div
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${
            mobileOpen ? "grid-rows-[1fr] visible" : "grid-rows-[0fr] invisible"
          }`}
        >
          <div className="overflow-hidden">
            <ul className="px-6 pb-6 flex flex-col gap-1 border-t border-line pt-4 bg-bg">
              {links.map((link, i) => {
                const Icon = link.icon;
                const isActive = activeId === link.id;

                return (
                  <li
                    key={link.href}
                    style={{
                      transitionDelay: mobileOpen ? `${60 + i * 25}ms` : "0ms",
                    }}
                    className={`transition-[opacity,transform] duration-300 ease-out ${
                      mobileOpen
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 -translate-y-1"
                    }`}
                  >
                    <a
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 py-2.5 px-3 rounded-lg border transition-colors ${
                        isActive
                          ? "bg-surface text-text border-line"
                          : "text-muted hover:text-text border-transparent"
                      }`}
                    >
                      <span className="font-mono text-xs text-accent w-5 text-center">
                        {link.index}
                      </span>
                      <Icon size={17} />
                      <span className="text-sm">{link.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </header>
    </>
  );
}
