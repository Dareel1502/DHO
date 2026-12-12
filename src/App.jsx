import { ContactModalProvider } from "./context/ContactModalContext";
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

export default function App() {
  return (
    <ContactModalProvider>
      <div className="min-h-svh selection:bg-accent selection:text-bg">
        <Nav />
        <div className="md:pl-16">
          <main>
            <Hero />
            <Stats />
            <Work />
            <Services />
            <Experience />
            <Testimonials />
            <Certificates />
            <About />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
      <ContactModal />
      <AIChat />
      <PortfolioBot />
    </ContactModalProvider>
  );
}
