import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  X,
  ArrowUpRight,
  HelpCircle,
  Send,
  Loader2,
  MapPin,
  RotateCcw,
  Layers,
  Check,
  Copy,
} from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";
import {
  SECTION_TIPS,
  QUICK_QUESTIONS,
  getTipForElement,
  buildContextualPrompt,
} from "../data/botKnowledge";

const BOT_SIZE = 42;
const GREETED_KEY = "daryl_bot_greeted_v3";
const DOCKED_KEY = "daryl_bot_docked_v3";

// Throw physics constants (ONLY active when user flicks/throws the bot)
const GRAVITY = 0.52;
const AIR_DRAG = 0.992;
const WALL_BOUNCE = 0.58;
const FLOOR_FRICTION = 0.82;

export default function PortfolioBot() {
  const { open: openContactModal } = useContactModal();

  // Poses: sleep | wake | idle | glide | explain | drag | tumble | nod
  const [pose, setPose] = useState("sleep");
  const [facing, setFacing] = useState(1);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [tip, setTip] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState("top");
  const [focusedCardTitle, setFocusedCardTitle] = useState("");
  const [hasDwellInsight, setHasDwellInsight] = useState(false);
  const [bubbleAlignRight, setBubbleAlignRight] = useState(true);
  const [bubbleBelow, setBubbleBelow] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Anti-annoyance session memory
  const [minimalDock, setMinimalDock] = useState(
    () => sessionStorage.getItem(DOCKED_KEY) === "1",
  );
  const dismissCountRef = useRef(0);

  // Multi-turn AI conversation state
  const [customInput, setCustomInput] = useState("");
  const [lastUserPrompt, setLastUserPrompt] = useState("");
  const [askingAi, setAskingAi] = useState(false);
  const [aiError, setAiError] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  // Position, Autonomous Patrol & Throw-Only Physics Refs
  const botRef = useRef(null);
  const inputRef = useRef(null);
  const posRef = useRef({
    x: 110,
    y: 120,
    targetX: 110,
    targetY: 120,
    vx: 0,
    vy: 0,
    throwing: false, // TRUE only while airborne from a user throw
    patrolIndex: 0,
    nextPatrolAt: 0,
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

  const poseRef = useRef("sleep");
  poseRef.current = pose;
  const autoCloseTimerRef = useRef(null);
  const dwellTimerRef = useRef(null);

  const getBounds = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minX = vw >= 768 ? 84 : 14;
    const maxX = vw - BOT_SIZE - 20;
    const minY = 76;
    const maxY = vh - BOT_SIZE - 24;
    return { vw, vh, minX, maxX, minY, maxY };
  }, []);

  // Collect all card & text boxes so autonomous patrol NEVER enters a card
  const getForbiddenRects = useCallback(() => {
    const vh = window.innerHeight;
    const nodes = Array.from(
      document.querySelectorAll(
        "main .rounded-2xl, main article, main h1, main h2, main h3, main p, main form, main ul",
      ),
    );
    const rects = [];
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 14) continue;
      if (r.bottom < 40 || r.top > vh - 20) continue;
      rects.push({
        left: r.left - 8,
        right: r.right + 8,
        top: r.top - 8,
        bottom: r.bottom + 8,
      });
    }
    return rects;
  }, []);

  // Push any resting/patrol target cleanly outside cards and text blocks
  const resolveSafePosition = useCallback(
    (rawX, rawY) => {
      const { minX, maxX, minY, maxY, vw } = getBounds();
      let x = Math.min(Math.max(minX, rawX), maxX);
      let y = Math.min(Math.max(minY, rawY), maxY);

      const forbidden = getForbiddenRects();

      for (let pass = 0; pass < 2; pass++) {
        for (const box of forbidden) {
          const overlapsX = x + BOT_SIZE > box.left && x < box.right;
          const overlapsY = y + BOT_SIZE > box.top && y < box.bottom;

          if (overlapsX && overlapsY) {
            const aboveY = box.top - BOT_SIZE - 4;
            const rightMarginX = box.right + 6;
            const leftMarginX = box.left - BOT_SIZE - 6;

            if (aboveY >= minY) {
              y = aboveY;
            } else if (rightMarginX <= maxX) {
              x = rightMarginX;
            } else if (leftMarginX >= minX) {
              x = leftMarginX;
            } else {
              x = Math.min(maxX, vw - BOT_SIZE - 22);
              y = maxY;
            }
          }
        }
      }

      return {
        x: Math.min(Math.max(minX, x), maxX),
        y: Math.min(Math.max(minY, y), maxY),
      };
    },
    [getBounds, getForbiddenRects],
  );

  // Pick intentional, non-intrusive patrol waypoints around the active section
  const pickNextPatrolWaypoint = useCallback(
    (sectionId, stepIdx) => {
      const { minX, maxX, minY, maxY } = getBounds();
      if (minimalDock) {
        return { x: maxX - 6, y: maxY - 6 };
      }

      const activeSec = document.querySelector(
        `main section[id="${sectionId}"]`,
      );
      const candidates = [];

      if (activeSec) {
        const heading = activeSec.querySelector("h2, h1");
        if (heading) {
          const hr = heading.getBoundingClientRect();
          if (hr.top >= minY && hr.top <= maxY) {
            // Waypoint A: Right beside the section heading
            candidates.push({ x: hr.right + 18, y: hr.top - 4 });
            // Waypoint B: Above the top-left of the section
            candidates.push({ x: hr.left, y: hr.top - BOT_SIZE - 8 });
          }
        }

        // Waypoint C: Perched cleanly above the top border of a visible card in this section
        const cards = Array.from(activeSec.querySelectorAll(".rounded-2xl"));
        for (const card of cards.slice(0, 2)) {
          const cr = card.getBoundingClientRect();
          if (cr.top >= minY + 46 && cr.top <= maxY) {
            candidates.push({
              x: cr.right - BOT_SIZE - 14,
              y: cr.top - BOT_SIZE - 6,
            });
          }
        }
      }

      // Always include safe outer-margin waypoints so he can patrol the perimeter calmly
      candidates.push(
        { x: maxX - 10, y: Math.min(maxY - 20, 190) },
        { x: maxX - 10, y: maxY - 16 },
        { x: minX + 6, y: maxY - 16 },
      );

      const chosen = candidates[stepIdx % candidates.length];
      return resolveSafePosition(chosen.x, chosen.y);
    },
    [getBounds, minimalDock, resolveSafePosition],
  );

  const updateBubblePosition = useCallback(() => {
    const p = posRef.current;
    setBubbleAlignRight(p.x > window.innerWidth * 0.52);
    setBubbleBelow(p.y < 250);
  }, []);

  const showBubble = useCallback(
    (nextTip, durationMs = 0, nextPose = "explain") => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      updateBubblePosition();
      setTip(nextTip);
      setMenuOpen(false);
      setHasDwellInsight(false);
      setPose(nextPose);

      if (durationMs > 0) {
        autoCloseTimerRef.current = setTimeout(() => {
          setTip(null);
          setPose((prev) =>
            prev === "wake" || prev === "explain" ? "idle" : prev,
          );
        }, durationMs);
      }
    },
    [updateBubblePosition],
  );

  const handleCloseBubble = useCallback(() => {
    if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    setTip(null);
    setMenuOpen(false);
    setAiError("");
    setPose("idle");

    dismissCountRef.current += 1;
    if (dismissCountRef.current >= 2 && !minimalDock) {
      setMinimalDock(true);
      sessionStorage.setItem(DOCKED_KEY, "1");
      const { maxX, maxY } = getBounds();
      posRef.current.targetX = maxX - 6;
      posRef.current.targetY = maxY - 6;
    }
  }, [getBounds, minimalDock]);

  // Initial spawn + One-Greeting-Per-Session rule
  useEffect(() => {
    const { minX, maxX, maxY } = getBounds();
    const alreadyGreeted = sessionStorage.getItem(GREETED_KEY) === "1";
    const isDocked = sessionStorage.getItem(DOCKED_KEY) === "1";

    let startX = maxX - 10;
    let startY = maxY - 10;

    if (!isDocked) {
      const spawnBadge = document.querySelector("[data-bot-spawn]");
      if (spawnBadge) {
        const r = spawnBadge.getBoundingClientRect();
        startX = Math.min(Math.max(minX, r.left + 8), maxX);
        startY = Math.max(68, r.top - BOT_SIZE - 4);
      } else {
        startY = 124;
      }
    }

    posRef.current = {
      x: startX,
      y: startY,
      targetX: startX,
      targetY: startY,
      vx: 0,
      vy: 0,
      throwing: false,
      patrolIndex: 0,
      nextPatrolAt: performance.now() + 4500,
    };

    if (botRef.current) {
      botRef.current.style.transform = `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0)`;
    }

    if (alreadyGreeted || isDocked) {
      setPose("idle");
      return;
    }

    const wakeTimer = setTimeout(() => {
      if (dragRef.current.active || posRef.current.throwing) return;
      sessionStorage.setItem(GREETED_KEY, "1");
      const hr = new Date().getHours();
      const timeNote =
        hr >= 22 || hr < 5
          ? "Burning the midnight oil? "
          : "Exploring Daryl's builds? ";
      showBubble(
        {
          title: "Co-Pilot Ready · Press ? Anytime",
          text: `${timeNote}I patrol the margins to guide you—click me for architecture X-rays, or drag & toss me around!`,
          isStatusOnly: true,
        },
        4200,
        "wake",
      );
    }, 1800);

    return () => {
      clearTimeout(wakeTimer);
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    };
  }, [getBounds, showBubble]);

  // Keyboard shortcut: Press "?" anywhere outside an input to summon the co-pilot
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "?") {
        e.preventDefault();
        if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
        setTip(null);
        setHasDwellInsight(false);
        updateBubblePosition();
        setMenuOpen(true);
        setPose("idle");
        setTimeout(() => inputRef.current?.focus(), 60);
      } else if (e.key === "Escape" && (menuOpen || tip)) {
        handleCloseBubble();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCloseBubble, menuOpen, tip, updateBubblePosition]);

  // Unified 60fps Loop:
  // 1) If `throwing === true` -> full gravity, wall bounce, and floor friction
  // 2) Otherwise -> calm autonomous section patrol along card-free waypoints
  useEffect(() => {
    let rafId;

    const tick = (now) => {
      const p = posRef.current;
      const d = dragRef.current;
      const { minX, maxX, minY, maxY } = getBounds();

      if (!d.active) {
        if (p.throwing) {
          // --- THROW PHYSICS MODE (ONLY ACTIVE WHEN FLUNG BY USER) ---
          p.vy += GRAVITY;
          p.vx *= AIR_DRAG;
          p.vy *= AIR_DRAG;
          p.x += p.vx;
          p.y += p.vy;

          if (Math.abs(p.vx) > 0.8) {
            setFacing(p.vx > 0 ? 1 : -1);
          }

          // Left / Right viewport bounce
          if (p.x <= minX) {
            p.x = minX;
            p.vx = Math.abs(p.vx) * WALL_BOUNCE;
          } else if (p.x >= maxX) {
            p.x = maxX;
            p.vx = -Math.abs(p.vx) * WALL_BOUNCE;
          }

          // Ceiling bounce
          if (p.y <= minY) {
            p.y = minY;
            p.vy = Math.abs(p.vy) * WALL_BOUNCE;
          }

          // Floor bounce + friction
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

          // Once the throw settles, turn physics OFF and glide outside any card
          if (Math.hypot(p.vx, p.vy) < 0.45 && p.y >= maxY - 2) {
            p.throwing = false;
            p.vx = 0;
            p.vy = 0;
            const safeLanding = resolveSafePosition(p.x, p.y);
            p.targetX = safeLanding.x;
            p.targetY = safeLanding.y;
            p.nextPatrolAt = now + 4500;
            setPose("nod");
            setTimeout(() => {
              setPose((curr) => (curr === "nod" ? "idle" : curr));
            }, 900);
          }
        } else if (poseRef.current !== "sleep") {
          // --- AUTONOMOUS SECTION PATROL MODE (ZERO GRAVITY, ZERO CARD OVERLAP) ---
          if (!menuOpen && !tip && !minimalDock && now >= p.nextPatrolAt) {
            p.patrolIndex += 1;
            const nextWp = pickNextPatrolWaypoint(
              currentSection,
              p.patrolIndex,
            );
            p.targetX = nextWp.x;
            p.targetY = nextWp.y;
            p.nextPatrolAt = now + 5200;
          }

          const dx = p.targetX - p.x;
          const dy = p.targetY - p.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 0.6) {
            p.x += dx * 0.055;
            p.y += dy * 0.055;
            if (Math.abs(dx) > 1.5) {
              setFacing(dx > 0 ? 1 : -1);
            }
            if (
              poseRef.current !== "explain" &&
              poseRef.current !== "wake" &&
              poseRef.current !== "nod" &&
              !menuOpen
            ) {
              setPose("glide");
            }
          } else {
            p.x = p.targetX;
            p.y = p.targetY;
            if (poseRef.current === "glide") {
              setPose(tip ? "explain" : "idle");
            }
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
  }, [
    currentSection,
    getBounds,
    menuOpen,
    minimalDock,
    pickNextPatrolWaypoint,
    resolveSafePosition,
    tip,
  ]);

  // Update active section on scroll & smoothly guide him to the new section's safe perch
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

      const sectionChanged = activeId !== currentSection;
      setCurrentSection(activeId);

      if (dragRef.current.active || posRef.current.throwing) return;

      if (tip?.isStatusOnly) {
        if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
        setTip(null);
        setPose("idle");
      }

      if (poseRef.current === "sleep") {
        setPose("idle");
      }

      if (!menuOpen && !tip) {
        if (sectionChanged) {
          posRef.current.patrolIndex = 0;
        }
        const safe = pickNextPatrolWaypoint(
          activeId,
          posRef.current.patrolIndex,
        );
        posRef.current.targetX = safe.x;
        posRef.current.targetY = safe.y;
        posRef.current.nextPatrolAt = performance.now() + 5000;
      } else {
        const safeCurrent = resolveSafePosition(
          posRef.current.targetX,
          posRef.current.targetY,
        );
        posRef.current.targetX = safeCurrent.x;
        posRef.current.targetY = safeCurrent.y;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [
    currentSection,
    menuOpen,
    pickNextPatrolWaypoint,
    resolveSafePosition,
    tip,
  ]);

  // Dwell-Time Curiosity: If visitor pauses on a card for 3.2s, perch outside its top border & show "i" badge
  useEffect(() => {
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
          if (
            minimalDock ||
            menuOpen ||
            tip ||
            dragRef.current.active ||
            posRef.current.throwing
          ) {
            return;
          }
          setHasDwellInsight(true);
          const r = cardEl.getBoundingClientRect();
          const safePerch = resolveSafePosition(
            r.right - BOT_SIZE - 12,
            r.top - BOT_SIZE - 6,
          );
          posRef.current.targetX = safePerch.x;
          posRef.current.targetY = safePerch.y;
          posRef.current.nextPatrolAt = performance.now() + 7000;
        }, 3200);
      }
    };

    const handleCopy = () => {
      setPose("nod");
      setTimeout(() => {
        setPose((p) => (p === "nod" ? "idle" : p));
      }, 1100);
    };

    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("copy", handleCopy);
    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("copy", handleCopy);
      clearTimeout(dwellTimerRef.current);
    };
  }, [focusedCardTitle, menuOpen, minimalDock, resolveSafePosition, tip]);

  // Eye tracking, Dragging & Throw Release Velocity Calculation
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

      // Smoothed throw velocity in px/frame (~16.6ms)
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
        setAiError("");
        setHasDwellInsight(false);
        updateBubblePosition();
        setMenuOpen(true);
        setPose("idle");
        return;
      }

      const throwSpeed = Math.hypot(d.vx, d.vy);
      if (throwSpeed > 3.5) {
        // User flung/threw him! Activate physics until he lands & settles
        posRef.current.vx = Math.max(-26, Math.min(26, d.vx));
        posRef.current.vy = Math.max(-26, Math.min(26, d.vy));
        posRef.current.throwing = true;
        setPose("tumble");
      } else {
        // Gentle drop: snap outside any card & resume autonomous patrol
        posRef.current.throwing = false;
        const safeDrop = resolveSafePosition(
          posRef.current.x,
          posRef.current.y,
        );
        posRef.current.targetX = safeDrop.x;
        posRef.current.targetY = safeDrop.y;
        posRef.current.nextPatrolAt = performance.now() + 4500;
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
  }, [getBounds, resolveSafePosition, updateBubblePosition]);

  const handlePointerDown = (e) => {
    if (e.target.closest("[data-bot-bubble]")) return;
    e.preventDefault();
    if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);

    setTip(null);
    setMenuOpen(false);
    setAiError("");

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

  async function handleAskAi(questionText, isScopeBrief = false) {
    const trimmed = (questionText || customInput).trim();
    if (!trimmed || askingAi) return;

    setAskingAi(true);
    setAiError("");
    setLastUserPrompt(trimmed);
    setCustomInput("");

    try {
      const promptPayload = isScopeBrief
        ? `A prospective client/recruiter shared this project idea: "${trimmed}". Give a crisp 3-bullet Project Fit & Stack Recommendation (1. Recommended Stack from Daryl's GHL/AI/Web skills, 2. Key Automation Flow, 3. Why Daryl is a strong fit). Keep it under 90 words and do not use em dashes.`
        : buildContextualPrompt(trimmed, currentSection, focusedCardTitle);

      const nextMessages = [
        ...chatHistory.slice(-4),
        { role: "user", content: promptPayload },
      ];

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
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
      const looksLikeRejection = replyText.toLowerCase().includes("not a fit");

      setChatHistory([
        ...nextMessages,
        { role: "assistant", content: replyText },
      ]);

      showBubble(
        {
          title: trimmed.length > 34 ? `${trimmed.slice(0, 34)}…` : trimmed,
          text: replyText,
          showContactCta: !looksLikeRejection,
          briefText: `Project Inquiry: ${trimmed}\n\nAI Stack Summary:\n${replyText}`,
        },
        0,
        "explain",
      );
    } catch (err) {
      setAiError(err.message || "Couldn't reach AI right now.");
    } finally {
      setAskingAi(false);
    }
  }

  const handleQuickQuestion = (q) => {
    if (q.action === "explain_current") {
      if (focusedCardTitle) {
        handleAskAi(
          `Architecture X-Ray for "${focusedCardTitle}": explain the stack, automation workflow, and business impact in 3 short sentences (no em dashes).`,
        );
        return;
      }
      const secTip = SECTION_TIPS[currentSection] || SECTION_TIPS.top;
      showBubble(secTip, 0, "explain");
      return;
    }
    showBubble(
      {
        title: q.label,
        text: q.answer,
        showContactCta: q.showContactCta,
      },
      0,
      "explain",
    );
  };

  return (
    <div
      ref={botRef}
      style={{
        width: BOT_SIZE,
        height: BOT_SIZE,
        transform: `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`,
      }}
      className={`fixed top-0 left-0 z-[80] select-none pointer-events-none will-change-transform transition-opacity duration-500 ${
        pose === "sleep" ? "opacity-35" : "opacity-100"
      }`}
    >
      {/* Speech Bubble / Interactive Co-Pilot Menu */}
      {(tip || menuOpen) && (
        <div
          data-bot-bubble
          className={`pointer-events-auto absolute w-72 sm:w-80 rounded-2xl bg-surface/95 backdrop-blur-md border border-line shadow-2xl p-3.5 text-left transition-all duration-200 ${
            bubbleBelow ? "top-[50px]" : "bottom-[50px]"
          } ${bubbleAlignRight ? "right-0" : "left-0"}`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent truncate">
              <Sparkles size={12} className="shrink-0" />
              <span className="truncate">
                {menuOpen ? "Daryl's Portfolio Co-Pilot" : tip?.title}
              </span>
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {minimalDock && (
                <button
                  type="button"
                  title="Resume autonomous section patrol"
                  onClick={() => {
                    setMinimalDock(false);
                    sessionStorage.removeItem(DOCKED_KEY);
                    const safe = pickNextPatrolWaypoint(currentSection, 0);
                    posRef.current.targetX = safe.x;
                    posRef.current.targetY = safe.y;
                    posRef.current.nextPatrolAt = performance.now() + 4500;
                  }}
                  className="p-1 rounded-md text-faint hover:text-accent transition-colors"
                >
                  <RotateCcw size={12} />
                </button>
              )}
              <button
                type="button"
                onClick={handleCloseBubble}
                aria-label="Close co-pilot bubble"
                className="p-1 rounded-md text-faint hover:text-text transition-colors"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          {menuOpen ? (
            <div className="space-y-2 mt-2">
              <div className="flex items-center justify-between gap-1.5 rounded-lg bg-bg border border-line px-2.5 py-1 font-mono text-[10px] text-muted">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin size={11} className="text-accent shrink-0" />
                  <span className="truncate">
                    Context:{" "}
                    <strong className="text-text">
                      {focusedCardTitle || currentSection.toUpperCase()}
                    </strong>
                  </span>
                </span>
                <span className="text-[9px] text-faint shrink-0">[?]</span>
              </div>

              {focusedCardTitle && (
                <button
                  type="button"
                  disabled={askingAi}
                  onClick={() =>
                    handleAskAi(
                      `Architecture X-Ray for "${focusedCardTitle}": break down the tech stack, workflow logic, and measurable result in 3 short sentences (no em dashes).`,
                    )
                  }
                  className="w-full text-left font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-accent/40 bg-accent/10 text-accent hover:bg-accent hover:text-bg transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    Architecture X-Ray: {focusedCardTitle}
                  </span>
                  <Layers size={12} className="shrink-0" />
                </button>
              )}

              <div className="space-y-1.5">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    disabled={askingAi}
                    onClick={() => handleQuickQuestion(q)}
                    className="w-full text-left font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-line text-text hover:border-accent hover:text-accent transition-colors flex items-center justify-between gap-2 disabled:opacity-50"
                  >
                    <span>{q.label}</span>
                    <HelpCircle size={12} className="shrink-0 text-faint" />
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAi();
                }}
                className="pt-2 border-t border-line space-y-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    ref={inputRef}
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    disabled={askingAi}
                    placeholder="Ask or paste a project idea to scope..."
                    className="flex-1 min-w-0 rounded-lg bg-bg border border-line px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={askingAi || !customInput.trim()}
                    aria-label="Ask AI co-pilot"
                    className="shrink-0 w-7 h-7 rounded-full bg-text text-bg flex items-center justify-center disabled:opacity-40 hover:bg-accent transition-colors"
                  >
                    {askingAi ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Send size={12} />
                    )}
                  </button>
                </div>

                {customInput.trim().length > 12 && (
                  <button
                    type="button"
                    disabled={askingAi}
                    onClick={() => handleAskAi(customInput, true)}
                    className="w-full text-center font-mono text-[10px] py-1 rounded-md bg-bg border border-accent/40 text-accent hover:bg-accent hover:text-bg transition-colors"
                  >
                    ⚡ Run Project Fit & Stack Estimator on this idea
                  </button>
                )}
              </form>

              {aiError && (
                <p className="font-mono text-[11px] text-red-400">{aiError}</p>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-muted leading-relaxed whitespace-pre-line">
                {tip.text}
              </p>
              {!tip.isStatusOnly && (
                <div className="mt-2.5 pt-2 border-t border-line flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAiError("");
                      setTip(null);
                      setMenuOpen(true);
                    }}
                    className="font-mono text-[11px] text-faint hover:text-accent transition-colors"
                  >
                    ← Ask follow-up
                  </button>
                  {tip.showContactCta && (
                    <div className="flex items-center gap-1.5">
                      {tip.briefText && (
                        <button
                          type="button"
                          title="Copy scoped project brief"
                          onClick={() => {
                            navigator.clipboard.writeText(tip.briefText);
                            setCopiedBrief(true);
                            setTimeout(() => setCopiedBrief(false), 2000);
                          }}
                          className="p-1.5 rounded-full border border-line bg-bg text-muted hover:text-accent transition-colors"
                        >
                          {copiedBrief ? (
                            <Check size={11} className="text-emerald-400" />
                          ) : (
                            <Copy size={11} />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (tip.briefText) {
                            navigator.clipboard?.writeText(tip.briefText);
                          }
                          setTip(null);
                          setMenuOpen(false);
                          openContactModal();
                        }}
                        className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1 rounded-full bg-text text-bg hover:bg-accent transition-colors"
                      >
                        {lastUserPrompt ? "Send Brief" : "Hire Daryl"}
                        <ArrowUpRight size={11} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Autonomous Patrol & Throw-Physics Robot */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            updateBubblePosition();
            setMenuOpen((v) => !v);
          }
        }}
        aria-label="Interactive AI portfolio co-pilot (click to ask, drag & toss for physics)"
        title="Click to ask · Drag & throw me around!"
        className={`pointer-events-auto group relative w-[42px] h-[42px] flex items-center justify-center touch-none focus:outline-none transition-transform duration-300 ${
          pose === "drag"
            ? "cursor-grabbing scale-110"
            : pose === "tumble"
              ? "animate-spin"
              : pose === "nod"
                ? "animate-bounce"
                : "cursor-pointer hover:scale-105"
        }`}
      >
        {hasDwellInsight && !menuOpen && !tip && (
          <span className="absolute -top-2 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-bg font-mono text-[10px] font-bold shadow-md animate-bounce">
            i
          </span>
        )}

        <svg
          viewBox="0 0 64 64"
          className="w-[42px] h-[42px] overflow-visible drop-shadow-md"
          style={{
            transform: facing === -1 ? "scaleX(-1)" : "scaleX(1)",
          }}
        >
          {/* Soft Hover Shadow */}
          <ellipse
            cx="32"
            cy="60"
            rx={
              pose === "glide" || pose === "drag" || pose === "tumble"
                ? "8"
                : "13"
            }
            ry="2.5"
            className="fill-black/25 transition-all duration-200"
          />

          {/* Smart Signal Antenna */}
          <line
            x1="32"
            y1="14"
            x2="32"
            y2={pose === "sleep" ? "11" : "6"}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="text-text transition-all duration-300"
          />
          {pose !== "sleep" && (
            <>
              <circle
                cx="32"
                cy="5"
                r="3.5"
                className={
                  tip || menuOpen || askingAi || hasDwellInsight
                    ? "fill-accent animate-ping"
                    : "fill-accent"
                }
              />
              <circle cx="32" cy="5" r="3" className="fill-accent" />
            </>
          )}

          {/* Left Stabilizer Fin */}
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

          {/* Right Stabilizer Fin */}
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

          {/* Sleek Rounded Chassis */}
          <rect
            x="14"
            y="14"
            width="36"
            height="32"
            rx="12"
            className="fill-text stroke-line"
            strokeWidth="2"
          />

          {/* Visor Screen */}
          <rect
            x="19"
            y="20"
            width="26"
            height="16"
            rx="6"
            className="fill-bg"
          />

          {/* Expressive Visor Eyes */}
          {pose === "sleep" ? (
            <g
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-muted"
            >
              <line x1="23.5" y1="28.5" x2="29.5" y2="28.5" />
              <line x1="34.5" y1="28.5" x2="40.5" y2="28.5" />
            </g>
          ) : pose === "tumble" ? (
            /* Dizzy X-eyes while thrown through the air */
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

          {/* Chest Status Bar */}
          <rect
            x="25"
            y="40"
            width="14"
            height="2.5"
            rx="1.25"
            className={pose === "sleep" ? "fill-muted/40" : "fill-accent/80"}
          />

          {/* Hover Thruster Base */}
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
