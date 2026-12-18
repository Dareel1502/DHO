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
      {/* Desktop: Architectural Hover-Expanding Left Rail */}
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`hidden md:flex flex-col fixed inset-y-0 left-0 z-40 bg-bg/95 backdrop-blur-md border-r border-line transition-[width] duration-300 ease-out ${
          expanded ? "w-64 shadow-2xl shadow-black/20" : "w-16"
        }`}
      >
        <a
          href="#top"
          className={`flex items-center h-20 shrink-0 border-b border-line transition-colors hover:bg-surface/40 ${
            expanded ? "justify-between px-6" : "justify-center px-0"
          }`}
        >
          <span
            className={`font-display text-text whitespace-nowrap overflow-hidden ${
              expanded ? "text-lg" : "text-sm font-semibold tracking-wider"
            }`}
          >
            {expanded ? profile.name : "DHO"}
          </span>
          {expanded && (
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          )}
        </a>

        <ul className="flex-1 flex flex-col gap-1.5 px-2 py-5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = activeId === link.id;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`relative flex items-center rounded-xl transition-all py-2.5 ${
                    expanded ? "gap-3 px-3" : "justify-center px-0"
                  } ${
                    isActive
                      ? "bg-surface text-text border border-line"
                      : "text-muted hover:text-text hover:bg-surface/60 border border-transparent"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-accent" />
                  )}
                  <span
                    className={`font-mono text-[11px] text-center shrink-0 overflow-hidden transition-all duration-300 ${
                      expanded ? "w-5 opacity-100" : "w-0 opacity-0"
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
                    className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ${
                      expanded
                        ? "max-w-[9.5rem] opacity-100"
                        : "max-w-0 opacity-0"
                    }`}
                  >
                    {link.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        {/* Bottom Theme Toggle & Quick Action */}
        <div className="p-2 border-t border-line space-y-2">
          <ThemeToggle expanded={expanded} />
          <button
            type="button"
            onClick={openContactModal}
            className={`w-full flex items-center rounded-xl bg-surface border border-line text-text hover:border-accent hover:text-accent transition-colors py-2.5 ${
              expanded ? "justify-between px-3.5" : "justify-center px-0"
            }`}
            title="Start a Project"
          >
            {expanded ? (
              <>
                <span className="font-mono text-xs">Start a Project</span>
                <ArrowUpRight size={15} className="text-accent" />
              </>
            ) : (
              <ArrowUpRight size={17} className="text-accent" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile: Glassmorphic Top Bar */}
      <header
        className={`md:hidden fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          mobileOpen
            ? "bg-bg border-b border-line"
            : "bg-bg/90 backdrop-blur-md border-b border-line"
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
              className="p-1.5 rounded-lg border border-line bg-surface text-text"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <ul className="px-6 pb-6 flex flex-col gap-1 border-t border-line pt-4 bg-bg">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = activeId === link.id;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 py-2.5 px-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-surface text-text border border-line"
                        : "text-muted hover:text-text"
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
        )}
      </header>
    </>
  );
}
