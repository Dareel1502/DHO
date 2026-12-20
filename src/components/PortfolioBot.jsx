import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  X,
  ArrowUpRight,
  Send,
  Loader2,
  MapPin,
  Layers,
  Check,
  Copy,
  RotateCcw,
} from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";
import {
  SECTION_TIPS,
  QUICK_QUESTIONS,
  getTipForElement,
  buildContextualPrompt,
} from "../data/botKnowledge";

const BOT_SIZE = 46;
const GREETED_KEY = "daryl_bot_greeted_v5";

const GRAVITY = 0.52;
const AIR_DRAG = 0.992;
const WALL_BOUNCE = 0.58;
const FLOOR_FRICTION = 0.82;

function computeDockCoords() {
  if (typeof window === "undefined") return { x: 24, y: 500 };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const x = Math.max(vw >= 768 ? 84 : 16, vw - BOT_SIZE - 24);
  const y = Math.max(84, vh - BOT_SIZE - 24);
  return { x, y };
}

export default function PortfolioBot() {
  const { open: openContactModal } = useContactModal();

  // Poses: wake | idle | explain | drag | tumble | nod
  const [pose, setPose] = useState("idle");
  const [facing, setFacing] = useState(-1);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [welcomeToast, setWelcomeToast] = useState(false);

  // Page & Card Context
  const [currentSection, setCurrentSection] = useState("top");
  const [focusedCardTitle, setFocusedCardTitle] = useState("");
  const [hasDwellInsight, setHasDwellInsight] = useState(false);
  const [bubbleAlignRight, setBubbleAlignRight] = useState(true);
  const [bubbleBelow, setBubbleBelow] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  // Full Multi-Turn Chat State
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey! I'm Daryl's AI Co-Pilot. Ask me anything about his stack, GHL automations, or paste a project idea to scope.",
    },
  ]);

  const botRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const initialDock = computeDockCoords();

  const posRef = useRef({
    x: initialDock.x,
    y: initialDock.y,
    targetX: initialDock.x,
    targetY: initialDock.y,
    vx: 0,
    vy: 0,
    throwing: false,
  });

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
  });

  const dwellTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const getBounds = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minX = vw >= 768 ? 84 : 16;
    const maxX = vw - BOT_SIZE - 24;
    const minY = 76;
    const maxY = vh - BOT_SIZE - 24;
    return { vw, vh, minX, maxX, minY, maxY };
  }, []);

  const updateBubblePosition = useCallback(() => {
    const p = posRef.current;
    setBubbleAlignRight(p.x > window.innerWidth * 0.5);
    setBubbleBelow(p.y < 360);
  }, []);

  // Auto-scroll chat to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  // Initial corner dock & subtle one-time greeting toast
  useEffect(() => {
    const dock = computeDockCoords();
    posRef.current = {
      x: dock.x,
      y: dock.y,
      targetX: dock.x,
      targetY: dock.y,
      vx: 0,
      vy: 0,
      throwing: false,
    };

    if (botRef.current) {
      botRef.current.style.transform = `translate3d(${dock.x.toFixed(1)}px, ${dock.y.toFixed(1)}px, 0)`;
    }

    if (sessionStorage.getItem(GREETED_KEY) === "1") return;

    const timer = setTimeout(() => {
      if (dragRef.current.active || posRef.current.throwing) return;
      sessionStorage.setItem(GREETED_KEY, "1");
      updateBubblePosition();
      setWelcomeToast(true);
      setPose("wake");
      toastTimerRef.current = setTimeout(() => {
        setWelcomeToast(false);
        setPose("idle");
      }, 3600);
    }, 1400);

    return () => {
      clearTimeout(timer);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [updateBubblePosition]);

  // Keep docked on window resize
  useEffect(() => {
    const handleResize = () => {
      if (dragRef.current.active || posRef.current.throwing) return;
      const dock = computeDockCoords();
      posRef.current.x = dock.x;
      posRef.current.y = dock.y;
      posRef.current.targetX = dock.x;
      posRef.current.targetY = dock.y;
      updateBubblePosition();
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [updateBubblePosition]);

  // Keyboard shortcut "?" to open chat, "Escape" to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "?") {
        e.preventDefault();
        setWelcomeToast(false);
        setHasDwellInsight(false);
        updateBubblePosition();
        setIsOpen(true);
        setPose("explain");
        setTimeout(() => inputRef.current?.focus(), 60);
      } else if (e.key === "Escape" && (isOpen || welcomeToast)) {
        setIsOpen(false);
        setWelcomeToast(false);
        setPose("idle");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, welcomeToast, updateBubblePosition]);

  // 60fps loop (stationary unless user drags/throws him)
  useEffect(() => {
    let rafId;
    const tick = () => {
      const p = posRef.current;
      const d = dragRef.current;
      const { minX, maxX, minY, maxY } = getBounds();

      if (!d.active) {
        if (p.throwing) {
          p.vy += GRAVITY;
          p.vx *= AIR_DRAG;
          p.vy *= AIR_DRAG;
          p.x += p.vx;
          p.y += p.vy;

          if (Math.abs(p.vx) > 0.8) setFacing(p.vx > 0 ? 1 : -1);

          if (p.x <= minX) {
            p.x = minX;
            p.vx = Math.abs(p.vx) * WALL_BOUNCE;
          } else if (p.x >= maxX) {
            p.x = maxX;
            p.vx = -Math.abs(p.vx) * WALL_BOUNCE;
          }

          if (p.y <= minY) {
            p.y = minY;
            p.vy = Math.abs(p.vy) * WALL_BOUNCE;
          }

          if (p.y >= maxY) {
            p.y = maxY;
            if (Math.abs(p.vy) > 2.2) {
              p.vy = -p.vy * WALL_BOUNCE;
              p.vx *= FLOOR_FRICTION;
            } else {
              p.vy = 0;
              p.vx *= 0.72;
            }
          }

          if (Math.hypot(p.vx, p.vy) < 0.45 && p.y >= maxY - 2) {
            p.throwing = false;
            p.vx = 0;
            p.vy = 0;
            const dock = computeDockCoords();
            p.targetX = dock.x;
            p.targetY = dock.y;
            setFacing(-1);
            setPose("nod");
            setTimeout(() => {
              setPose((curr) => (curr === "nod" ? "idle" : curr));
            }, 800);
          }
        } else {
          const dx = p.targetX - p.x;
          const dy = p.targetY - p.y;
          if (Math.hypot(dx, dy) > 0.5) {
            p.x += dx * 0.08;
            p.y += dy * 0.08;
          } else {
            p.x = p.targetX;
            p.y = p.targetY;
          }
        }
      }

      if (botRef.current) {
        botRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [getBounds]);

  // Silent scroll & hover context awareness (zero autonomous bot movement)
  useEffect(() => {
    const handleScroll = () => {
      const sections = Array.from(
        document.querySelectorAll("main section[id]"),
      );
      const mid = window.innerHeight * 0.42;
      let activeId = "top";
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid * 0.4) {
          activeId = sec.id;
        }
      }
      setCurrentSection(activeId);
    };

    const handleMouseOver = (e) => {
      const cardEl = e.target.closest(
        "main .rounded-2xl, main li.rounded-full",
      );
      if (!cardEl) {
        clearTimeout(dwellTimerRef.current);
        return;
      }

      const elementTip = getTipForElement(cardEl);
      if (elementTip?.title && elementTip.title !== focusedCardTitle) {
        setFocusedCardTitle(elementTip.title);
        setHasDwellInsight(false);
        clearTimeout(dwellTimerRef.current);
        dwellTimerRef.current = setTimeout(() => {
          if (!isOpen && !dragRef.current.active && !posRef.current.throwing) {
            setHasDwellInsight(true);
          }
        }, 2200);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseover", handleMouseOver);
      clearTimeout(dwellTimerRef.current);
    };
  }, [focusedCardTitle, isOpen]);

  // Cursor eye tracking + optional drag/throw
  useEffect(() => {
    const handlePointerMove = (e) => {
      const p = posRef.current;
      const cx = p.x + BOT_SIZE / 2;
      const cy = p.y + BOT_SIZE / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      setEyeOffset({
        x: Math.cos(angle) * 2.2,
        y: Math.sin(angle) * 1.6,
      });

      const d = dragRef.current;
      if (!d.active) return;

      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
        d.moved = true;
      }

      const now = performance.now();
      const dt = Math.max(8, now - d.lastTime);
      const { minX, maxX, minY, maxY } = getBounds();
      const nextX = Math.min(Math.max(minX, e.clientX - d.offsetX), maxX);
      const nextY = Math.min(Math.max(minY, e.clientY - d.offsetY), maxY);

      const instantVx = ((nextX - d.lastX) / dt) * 16.6;
      const instantVy = ((nextY - d.lastY) / dt) * 16.6;
      d.vx = d.vx * 0.45 + instantVx * 0.55;
      d.vy = d.vy * 0.45 + instantVy * 0.55;
      d.lastX = nextX;
      d.lastY = nextY;
      d.lastTime = now;

      p.x = nextX;
      p.y = nextY;
      p.targetX = nextX;
      p.targetY = nextY;
    };

    const handlePointerUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;

      if (!d.moved) {
        setWelcomeToast(false);
        setHasDwellInsight(false);
        updateBubblePosition();
        setIsOpen((prev) => {
          const next = !prev;
          setPose(next ? "explain" : "idle");
          if (next) setTimeout(() => inputRef.current?.focus(), 60);
          return next;
        });
        return;
      }

      const throwSpeed = Math.hypot(d.vx, d.vy);
      if (throwSpeed > 3.5) {
        posRef.current.vx = Math.max(-26, Math.min(26, d.vx));
        posRef.current.vy = Math.max(-26, Math.min(26, d.vy));
        posRef.current.throwing = true;
        setPose("tumble");
      } else {
        posRef.current.throwing = false;
        posRef.current.targetX = posRef.current.x;
        posRef.current.targetY = posRef.current.y;
        setPose("idle");
      }
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [getBounds, updateBubblePosition]);

  const handlePointerDown = (e) => {
    if (e.target.closest("[data-bot-bubble]")) return;
    e.preventDefault();
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setWelcomeToast(false);

    const p = posRef.current;
    p.throwing = false;
    p.vx = 0;
    p.vy = 0;

    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - p.x,
      offsetY: e.clientY - p.y,
      lastX: p.x,
      lastY: p.y,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
    };
    setPose("drag");
  };

  async function sendMessage(overrideText, isScopeBrief = false) {
    const trimmed = (overrideText || input).trim();
    if (!trimmed || loading) return;

    setError("");
    setLoading(true);
    setPose("explain");
    if (!overrideText) setInput("");

    const userMsg = { role: "user", text: trimmed };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);

    try {
      const apiPrompt = isScopeBrief
        ? `A prospective client/recruiter shared this project idea: "${trimmed}". Give a crisp 3-bullet Project Fit & Stack Recommendation (1. Recommended Stack from Daryl's GHL/AI/Web skills, 2. Key Automation Flow, 3. Why Daryl is a strong fit). Keep it under 90 words and do not use em dashes.`
        : buildContextualPrompt(trimmed, currentSection, focusedCardTitle);

      const apiHistory = updatedMessages.slice(-6).map((m, idx, arr) => ({
        role: m.role,
        content: idx === arr.length - 1 ? apiPrompt : m.text,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiHistory }),
      });

      const raw = await res.text();
      let data;
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          res.ok ? "Invalid server response." : `Server error (${res.status}).`,
        );
      }

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status}).`);
      }

      const replyText =
        data.reply || "Let me know if you'd like to connect with Daryl!";
      const isRejection = replyText.toLowerCase().includes("not a fit");

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: replyText,
          showContactCta: !isRejection,
          briefText: isScopeBrief
            ? `Project Inquiry: ${trimmed}\n\nAI Stack Summary:\n${replyText}`
            : null,
        },
      ]);
      setPose("nod");
      setTimeout(() => {
        setPose((curr) => (curr === "nod" ? "explain" : curr));
      }, 700);
    } catch (err) {
      setError(err.message || "Couldn't reach AI right now.");
      setPose("idle");
    } finally {
      setLoading(false);
    }
  }

  const handleQuickPrompt = (q) => {
    if (q.action === "explain_current") {
      if (focusedCardTitle) {
        sendMessage(
          `Architecture X-Ray for "${focusedCardTitle}": explain the stack, workflow logic, and business impact in 3 short sentences (no em dashes).`,
        );
        return;
      }
      const secTip = SECTION_TIPS[currentSection] || SECTION_TIPS.top;
      setMessages((prev) => [
        ...prev,
        { role: "user", text: q.label },
        {
          role: "assistant",
          text: `${secTip.title}: ${secTip.text}`,
          showContactCta: secTip.showContactCta,
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", text: q.label },
      {
        role: "assistant",
        text: q.answer,
        showContactCta: q.showContactCta,
      },
    ]);
  };

  const resetChat = () => {
    setError("");
    setMessages([
      {
        role: "assistant",
        text: "Chat cleared. Ask me anything about Daryl's builds, GHL systems, or paste a project idea to scope!",
      },
    ]);
  };

  return (
    <div
      ref={botRef}
      style={{ width: BOT_SIZE, height: BOT_SIZE }}
      className="fixed top-0 left-0 z-[90] select-none pointer-events-none will-change-transform opacity-100"
    >
      {/* Subtle One-Time Greeting Toast */}
      {welcomeToast && !isOpen && (
        <div
          data-bot-bubble
          className={`pointer-events-auto absolute w-64 rounded-2xl bg-surface/95 backdrop-blur-md border border-line shadow-2xl p-3 text-left ${
            bubbleBelow ? "top-[54px]" : "bottom-[54px]"
          } ${bubbleAlignRight ? "right-0" : "left-0"}`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent">
              <Sparkles size={11} />
              Daryl's AI Co-Pilot
            </span>
            <button
              type="button"
              onClick={() => setWelcomeToast(false)}
              className="text-faint hover:text-text"
            >
              <X size={12} />
            </button>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Click me anytime to chat, inspect project architectures, or scope a
            build.
          </p>
        </div>
      )}

      {/* Full Multi-Turn AI Chat Window */}
      {isOpen && (
        <div
          data-bot-bubble
          className={`pointer-events-auto absolute w-[330px] sm:w-[375px] rounded-2xl bg-surface/95 backdrop-blur-md border border-line shadow-2xl shadow-black/70 flex flex-col overflow-hidden ${
            bubbleBelow ? "top-[54px]" : "bottom-[54px]"
          } ${bubbleAlignRight ? "right-0" : "left-0"}`}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-bg/90 border-b border-line flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse shrink-0" />
              <span className="font-mono text-xs text-text font-medium truncate">
                Daryl's AI Co-Pilot
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetChat}
                title="Clear conversation"
                className="p-1.5 rounded-lg text-faint hover:text-text hover:bg-surface transition-colors"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setPose("idle");
                }}
                aria-label="Close AI chat"
                className="p-1.5 rounded-lg text-faint hover:text-text hover:bg-surface transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Live Context Bar */}
          <div className="px-3.5 py-1.5 bg-surface border-b border-line/70 flex items-center justify-between gap-2 font-mono text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin size={10} className="text-accent shrink-0" />
              <span className="truncate">
                Viewing:{" "}
                <strong className="text-text">
                  {focusedCardTitle || currentSection.toUpperCase()}
                </strong>
              </span>
            </span>
            <span className="text-faint shrink-0">[?]</span>
          </div>

          {/* Scrollable Message Thread */}
          <div className="p-3.5 space-y-3 max-h-[300px] overflow-y-auto">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      isUser
                        ? "bg-text text-bg rounded-br-sm font-medium"
                        : "bg-bg border border-line text-text rounded-bl-sm"
                    }`}
                  >
                    {msg.text}

                    {!isUser && msg.showContactCta && (
                      <div className="mt-2.5 pt-2 border-t border-line/70 flex items-center justify-between gap-2">
                        {msg.briefText ? (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(msg.briefText);
                              setCopiedIdx(idx);
                              setTimeout(() => setCopiedIdx(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-muted hover:text-accent transition-colors"
                          >
                            {copiedIdx === idx ? (
                              <>
                                <Check size={11} className="text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                Copy Brief
                              </>
                            )}
                          </button>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (msg.briefText) {
                              navigator.clipboard?.writeText(msg.briefText);
                            }
                            setIsOpen(false);
                            openContactModal();
                          }}
                          className="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-full bg-accent text-white font-medium hover:opacity-90 transition-opacity"
                        >
                          {msg.briefText ? "Send Brief" : "Hire Daryl"}
                          <ArrowUpRight size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs font-mono text-muted px-1">
                <Loader2 size={13} className="animate-spin text-accent" />
                <span>Thinking...</span>
              </div>
            )}

            {error && (
              <p className="font-mono text-[11px] text-red-400 px-1">{error}</p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3.5 py-2 border-t border-line/70 bg-bg/50 flex gap-1.5 overflow-x-auto no-scrollbar">
            {focusedCardTitle && (
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  sendMessage(
                    `Architecture X-Ray for "${focusedCardTitle}": break down the tech stack, workflow logic, and measurable result in 3 short sentences (no em dashes).`,
                  )
                }
                className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent hover:bg-accent hover:text-bg transition-colors"
              >
                <Layers size={10} />
                X-Ray: {focusedCardTitle.slice(0, 18)}
              </button>
            )}
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q.id}
                type="button"
                disabled={loading}
                onClick={() => handleQuickPrompt(q)}
                className="shrink-0 font-mono text-[10px] px-2.5 py-1 rounded-full border border-line bg-surface text-muted hover:border-accent hover:text-accent transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-bg border-t border-line space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="Ask about Daryl or paste a project idea..."
                className="flex-1 min-w-0 rounded-xl bg-surface border border-line px-3 py-2 text-xs text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="shrink-0 w-8 h-8 rounded-full bg-text text-bg flex items-center justify-center disabled:opacity-40 hover:bg-accent hover:text-white transition-colors"
              >
                <Send size={13} />
              </button>
            </div>

            {input.trim().length > 12 && (
              <button
                type="button"
                disabled={loading}
                onClick={() => sendMessage(input, true)}
                className="w-full text-center font-mono text-[10px] py-1.5 rounded-lg bg-accent/10 border border-accent/35 text-accent hover:bg-accent hover:text-bg transition-colors"
              >
                ⚡ Run Project Fit & Stack Estimator on this idea
              </button>
            )}
          </form>
        </div>
      )}

      {/* Docked Robot Avatar Button */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            updateBubblePosition();
            setIsOpen((v) => !v);
          }
        }}
        aria-label="Toggle AI Co-Pilot Chat"
        title="Chat with Daryl's AI Co-Pilot"
        className={`pointer-events-auto group relative w-[46px] h-[46px] flex items-center justify-center touch-none focus:outline-none transition-transform duration-300 ${
          pose === "drag"
            ? "cursor-grabbing scale-110"
            : pose === "tumble"
              ? "animate-spin"
              : pose === "nod"
                ? "animate-bounce"
                : "cursor-pointer hover:scale-105"
        }`}
      >
        {hasDwellInsight && !isOpen && (
          <span className="absolute -top-1 -left-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-bg font-mono text-[10px] font-bold shadow-md">
            i
          </span>
        )}

        <svg
          viewBox="0 0 64 64"
          className="w-[46px] h-[46px] overflow-visible drop-shadow-lg"
          style={{
            transform: facing === -1 ? "scaleX(-1)" : "scaleX(1)",
          }}
        >
          <ellipse
            cx="32"
            cy="60"
            rx={pose === "drag" || pose === "tumble" ? "8" : "13"}
            ry="2.5"
            className="fill-text/20 transition-all duration-200"
          />

          <line
            x1="32"
            y1="14"
            x2="32"
            y2="6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="text-text"
          />
          <circle
            cx="32"
            cy="5"
            r="3.5"
            className={
              isOpen || loading ? "fill-accent animate-ping" : "fill-accent"
            }
          />
          <circle cx="32" cy="5" r="3" className="fill-accent" />

          <rect
            x="8"
            y={
              pose === "wake" ||
              pose === "explain" ||
              pose === "nod" ||
              pose === "tumble"
                ? "24"
                : "33"
            }
            width="6"
            height="13"
            rx="3"
            className="fill-surface stroke-line transition-all duration-200"
            strokeWidth="2"
          />
          <rect
            x="50"
            y={
              pose === "wake" ||
              pose === "explain" ||
              pose === "nod" ||
              pose === "tumble"
                ? "24"
                : "33"
            }
            width="6"
            height="13"
            rx="3"
            className="fill-surface stroke-line transition-all duration-200"
            strokeWidth="2"
          />

          <rect
            x="14"
            y="14"
            width="36"
            height="32"
            rx="12"
            className="fill-text stroke-line"
            strokeWidth="2"
          />

          <rect
            x="19"
            y="20"
            width="26"
            height="16"
            rx="6"
            className="fill-bg"
          />

          {pose === "tumble" ? (
            <g
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="text-accent"
            >
              <line x1="24" y1="25.5" x2="29" y2="30.5" />
              <line x1="29" y1="25.5" x2="24" y2="30.5" />
              <line x1="35" y1="25.5" x2="40" y2="30.5" />
              <line x1="40" y1="25.5" x2="35" y2="30.5" />
            </g>
          ) : pose === "wake" || pose === "explain" || pose === "nod" ? (
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="text-accent"
            >
              <path d="M 23.5 29 Q 26.5 24.5 29.5 29" />
              <path d="M 34.5 29 Q 37.5 24.5 40.5 29" />
            </g>
          ) : (
            <g
              style={{
                transform: `translate(${eyeOffset.x * facing}px, ${eyeOffset.y}px)`,
              }}
            >
              <circle cx="26.5" cy="28" r="2.6" className="fill-accent" />
              <circle cx="37.5" cy="28" r="2.6" className="fill-accent" />
            </g>
          )}

          <rect
            x="25"
            y="40"
            width="14"
            height="2.5"
            rx="1.25"
            className="fill-accent/80"
          />

          <rect
            x="21"
            y="48"
            width="7"
            height="7"
            rx="3.5"
            className="fill-text stroke-line"
            strokeWidth="1.5"
          />
          <rect
            x="36"
            y="48"
            width="7"
            height="7"
            rx="3.5"
            className="fill-text stroke-line"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
