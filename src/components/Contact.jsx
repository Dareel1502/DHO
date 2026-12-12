import { useState } from "react";
import {
  Send,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { profile } from "../content";
import { trackEvent } from "../utils/tracker";

export default function Contact() {
  const ref = useReveal();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !name.trim() ||
      !email.trim() ||
      !message.trim() ||
      status === "sending"
    ) {
      return;
    }

    setStatus("sending");
    setErrorMsg("");

    try {
      // Log message to your Admin Dashboard Inbox
      await trackEvent("message", {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });

      // Deliver email via Web3Forms if configured
      if (profile.web3formsAccessKey) {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: profile.web3formsAccessKey,
            subject: `New Portfolio Message from ${name.trim()}`,
            from_name: name.trim(),
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        });
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || "Failed to send message.");
        }
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <section
      id="contact"
      ref={ref}
      className="reveal max-w-content mx-auto px-6 py-20 sm:py-28 border-t border-line"
    >
      <p className="font-mono text-xs text-accent mb-3">07 — Contact</p>
      <h2 className="font-display font-medium text-2xl sm:text-3xl text-text mb-4">
        Let's Build Something Solid
      </h2>
      <p className="text-muted leading-relaxed max-w-xl mb-10">
        Looking for a Software Engineer & Web Developer for a full-time role,
        contract build, or automated web system? Send a message below or book a
        call directly.
      </p>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Direct Contact Details Card */}
        <div className="lg:col-span-2 rounded-2xl bg-surface/60 border border-line p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="font-display text-lg text-text">Direct Channels</h3>
            <p className="text-sm text-muted leading-relaxed">
              Available for remote opportunities across US and international
              timezones.
            </p>

            <div className="space-y-3 pt-2">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 text-sm text-muted hover:text-accent transition-colors"
                >
                  <Mail size={16} className="text-accent shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}

              {profile.phone && (
                <a
                  href={profile.phoneSms || `tel:${profile.phone}`}
                  className="flex items-center gap-3 text-sm text-muted hover:text-accent transition-colors"
                >
                  <Phone size={16} className="text-accent shrink-0" />
                  <span>{profile.phone}</span>
                </a>
              )}

              {profile.calendlyUrl && (
                <a
                  href={profile.calendlyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-sm text-muted hover:text-accent transition-colors"
                >
                  <Calendar size={16} className="text-accent shrink-0" />
                  <span>Schedule a 30-min call</span>
                  <ArrowUpRight size={14} className="shrink-0" />
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-line/70 flex flex-wrap gap-3 font-mono text-xs text-faint">
            {profile.facebook && (
              <a
                href={profile.facebook}
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                Facebook
              </a>
            )}
            {profile.instagram && (
              <a
                href={profile.instagram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                Instagram
              </a>
            )}
            {profile.telegram && (
              <a
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                Telegram
              </a>
            )}
          </div>
        </div>

        {/* Contact Form Card */}
        <div className="lg:col-span-3 rounded-2xl bg-surface/60 border border-line p-6 sm:p-8">
          {status === "sent" ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 size={32} className="text-accent mx-auto" />
              <h3 className="font-display text-xl text-text">
                Message Received!
              </h3>
              <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
                Thanks for reaching out. Your message is now in my inbox and
                I'll reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-3 inline-flex items-center px-5 py-2.5 rounded-full border border-line font-mono text-xs text-text hover:border-accent hover:text-accent transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] text-muted mb-1.5">
                    NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-muted mb-1.5">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-muted mb-1.5">
                  MESSAGE
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the role, project scope, or timeline..."
                  className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors resize-none"
                />
              </div>

              {status === "error" && (
                <p className="font-mono text-xs text-red-400">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-text text-bg font-medium text-sm hover:bg-accent transition-colors disabled:opacity-50"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    Send Message
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
