import { useEffect, useState } from "react";
import { ContactModalProvider } from "./context/ContactModalContext";
import TechStack from "./components/TechStack";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Work from "./components/Work";
import Services from "./components/Services";
import Experience from "./components/Experience";
import Testimonials from "./components/Testimonials";
import Certificates from "./components/Certificates";
import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ContactModal from "./components/ContactModal";
import AIChat from "./components/AIChat";
import PortfolioBot from "./components/PortfolioBot";
import AdminPanel from "./components/AdminPanel";
import { trackEvent } from "./utils/tracker";

function isAdminUrl() {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "/admin" || window.location.hash === "#admin";
}

export default function App() {
  const [adminMode, setAdminMode] = useState(() => isAdminUrl());

  // Listen for browser Back/Forward navigation between "/" and "/admin"
  useEffect(() => {
    const handlePopState = () => setAdminMode(isAdminUrl());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Log unique visitor session once & track outbound link clicks
  useEffect(() => {
    if (isAdminUrl()) return;

    if (!sessionStorage.getItem("portfolio_visited")) {
      sessionStorage.setItem("portfolio_visited", "1");
      trackEvent("pageview", {
        referrer: document.referrer || "Direct",
        path: window.location.pathname,
      });
    }

    const handleGlobalClick = (e) => {
      const link = e.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("http")) {
        const label =
          link.textContent?.trim().slice(0, 45) ||
          href.replace(/^https?:\/\//, "");
        trackEvent("activity", {
          kind: "link",
          label: `Clicked external link: ${label}`,
        });
      }
    };

    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, []);

  const closeAdmin = () => {
    window.history.pushState(null, "", "/");
    setAdminMode(false);
  };

  if (adminMode) {
    return <AdminPanel onExit={closeAdmin} />;
  }

  return (
    <ContactModalProvider>
      <div className="min-h-svh selection:bg-accent selection:text-bg">
        <Nav />
        <div className="md:pl-16">
          <main className="w-full px-5 sm:px-8 lg:px-12">
            <Hero />
            <Stats />
            <Work />
            <Services />
            <TechStack />
            <Experience />
            <Testimonials />
            <Certificates />
            <About />
            <Contact />
          </main>
          <div className="w-full px-5 sm:px-8 lg:px-12">
            <Footer />
          </div>
        </div>
      </div>
      <ContactModal />
      <AIChat />
      <PortfolioBot />
    </ContactModalProvider>
  );
}
