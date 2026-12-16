import {
  Mail,
  Phone,
  Calendar,
  ArrowUpRight,
  Send,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { profile } from "../content";
import { useContactModal } from "../context/ContactModalContext";

export default function Contact() {
  const ref = useReveal();
  const { open: openContactModal } = useContactModal();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="reveal w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 sm:py-28 border-t border-line"
    >
      <div className="rounded-2xl bg-surface/75 border border-line p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left CTA Column (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <p className="font-mono text-xs text-accent">07 — Contact</p>
          <h2 className="font-display font-medium text-3xl sm:text-4xl lg:text-5xl text-text tracking-tight leading-[1.1]">
            Ready to build a faster site or automate your pipeline?
          </h2>
          <p className="text-muted text-sm sm:text-base leading-relaxed max-w-2xl">
            Whether you need a multi-location SEO website, a GoHighLevel CRM &
            A2P SMS system, or a custom web application, reach out directly or
            book a 30-minute discovery call.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={openContactModal}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors"
            >
              <Send size={15} />
              Send a Message
            </button>

            {profile.calendlyUrl && (
              <a
                href={profile.calendlyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-bg border border-line text-text font-medium text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <Calendar size={15} />
                Schedule 30-Min Call
              </a>
            )}
          </div>
        </div>

        {/* Right Direct Channels Bento Card (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-bg/90 border border-line p-6 space-y-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-accent block">
            Direct Channels
          </span>

          {/* Email Row with Copy Button */}
          <div className="rounded-xl bg-surface/80 border border-line p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Mail size={16} className="text-accent shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase text-faint">
                  Email
                </p>
                <a
                  href={`mailto:${profile.email}`}
                  className="font-mono text-xs sm:text-sm text-text hover:text-accent truncate block transition-colors"
                >
                  {profile.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              title="Copy email address"
              className="p-2 rounded-lg border border-line bg-bg text-muted hover:text-accent hover:border-accent transition-colors shrink-0"
            >
              {copiedEmail ? (
                <Check size={14} className="text-emerald-400" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>

          {/* Phone / SMS Row */}
          <a
            href={profile.phoneSms || `tel:${profile.phone}`}
            className="rounded-xl bg-surface/80 border border-line p-4 flex items-center justify-between gap-3 hover:border-accent/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Phone size={16} className="text-accent shrink-0" />
              <div>
                <p className="font-mono text-[10px] uppercase text-faint">
                  Phone / SMS
                </p>
                <span className="font-mono text-xs sm:text-sm text-text">
                  {profile.phone}
                </span>
              </div>
            </div>
            <ArrowUpRight size={15} className="text-faint" />
          </a>

          {/* Social Links Row */}
          <div className="pt-2 border-t border-line/70 flex flex-wrap items-center gap-2">
            {profile.facebook && (
              <a
                href={profile.facebook}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-muted bg-surface border border-line rounded-full px-3.5 py-1.5 hover:border-accent hover:text-accent transition-colors"
              >
                Facebook ↗
              </a>
            )}
            {profile.instagram && (
              <a
                href={profile.instagram}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-muted bg-surface border border-line rounded-full px-3.5 py-1.5 hover:border-accent hover:text-accent transition-colors"
              >
                Instagram ↗
              </a>
            )}
            {profile.telegram && (
              <a
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-muted bg-surface border border-line rounded-full px-3.5 py-1.5 hover:border-accent hover:text-accent transition-colors"
              >
                Telegram ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
