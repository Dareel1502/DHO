import { useState } from "react";
import { X, Send, CheckCircle2, Loader2, Mail } from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";
import { profile } from "../content";
import { trackEvent } from "../utils/tracker";

export default function ContactModal() {
  const { isOpen, close } = useContactModal();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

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
            subject: `New Portfolio Inquiry from ${name.trim()}`,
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

  function handleClose() {
    setStatus("idle");
    setErrorMsg("");
    close();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 sm:p-7 shadow-2xl relative"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close contact modal"
          className="absolute top-4 right-4 p-1.5 rounded-full text-faint hover:text-text transition-colors"
        >
          <X size={18} />
        </button>

        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-accent mb-2">
          <Mail size={13} />
          <span>Direct Inquiry</span>
        </div>

        <h3 className="font-display text-xl sm:text-2xl text-text mb-1.5">
          Send a Message
        </h3>
        <p className="text-sm text-muted mb-6">
          Tell me about your website, SEO, or automation project and I'll get
          back to you within 24 hours.
        </p>

        {status === "sent" ? (
          <div className="rounded-xl bg-bg border border-line p-6 text-center space-y-3">
            <CheckCircle2 size={28} className="text-accent mx-auto" />
            <h4 className="font-display text-lg text-text">Message Sent!</h4>
            <p className="text-xs text-muted leading-relaxed">
              Thanks for reaching out. Your message has been logged and
              delivered to {profile.name}.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 inline-flex items-center justify-center px-5 py-2 rounded-full bg-text text-bg font-medium text-xs hover:bg-accent transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] text-muted mb-1.5">
                YOUR NAME
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-muted mb-1.5">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] text-muted mb-1.5">
                PROJECT DETAILS
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goals, timeline, or website link..."
                className="w-full rounded-xl bg-bg border border-line px-3.5 py-2.5 text-sm text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors resize-none"
              />
            </div>

            {status === "error" && (
              <p className="font-mono text-xs text-red-400">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full py-3 rounded-xl bg-text text-bg font-medium text-sm hover:bg-accent transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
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
  );
}
