import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  X,
  ArrowUpRight,
  HelpCircle,
  Send,
  Loader2,
} from "lucide-react";
import { useContactModal } from "../context/ContactModalContext";
import {
  SECTION_TIPS,
  QUICK_QUESTIONS,
  getTipForElement,
  buildContextualPrompt,
} from "../data/botKnowledge";

const BOT_SIZE = 40;
const GRAVITY = 0.5;
const BOUNCE = 0.36;
const FRICTION = 0.86;

export default function PortfolioBot() {
  const { open: openContactModal } = useContactModal();

  // Starts camouflaged ("sleep") on the Hero role pill for 2 seconds before waking up
  const [pose, setPose] = useState("sleep"); // sleep | wake | idle | walk | jump | climb | drag | fall | dizzy | explain
  const [facing, setFacing] = useState(1);
  const [walkStep, setWalkStep] = useState(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [tip, setTip] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState("top");
  const [focusedLabel, setFocusedLabel] = useState("");
  const [bubbleAlignRight, setBubbleAlignRight] = useState(false);
  const [bubbleBelow, setBubbleBelow] = useState(false);

  // Custom AI question state (wired to /api/chat)
  const [customInput, setCustomInput] = useState("");
  const [askingAi, setAskingAi] = useState(false);
  const [aiError, setAiError] = useState("");

  // Physics & interaction refs
  const botRef = useRef(null);
  const physRef = useRef({
    x: 110,
    y: 120,
    vx: 0,
    vy: 0,
    grounded: true,
    platform: null,
    walkTargetX: null,
    climbTargetY: null,
    climbSideX: null,
    tilt: 0,
    wasThrown: false,
  });

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    history: [],
  });

  const poseRef = useRef("sleep");
  poseRef.current = pose;

  const mouseFollowTimerRef = useRef(null);
  const lastMousePosRef = useRef({ x: 200, y: 200 });
  const lastScrollYRef = useRef(
    typeof window !== "undefined" ? window.scrollY : 0,
  );
  const scrollUpAccumRef = useRef(0);
  const stepCounterRef = useRef(0);
  const autoCloseTimerRef = useRef(null);

  const getBounds = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minX = vw >= 768 ? 76 : 12;
    const maxX = vw - BOT_SIZE - 16;
    const floorY = vh - BOT_SIZE - 14;
    return { vw, vh, minX, maxX, floorY };
  }, []);

  const getTextRects = useCallback(() => {
    const vh = window.innerHeight;
    const nodes = Array.from(
      document.querySelectorAll(
        "main h1, main h2, main h3, main p, main blockquote, main figcaption",
      ),
    );
    const rects = [];
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 10) continue;
      if (r.bottom < 0 || r.top > vh) continue;
      rects.push(r);
    }
    return rects;
  }, []);

  const getSafePlatforms = useCallback(() => {
    const { minX, maxX, vh, vw } = getBounds();
    const textRects = getTextRects();

    const surfaceNodes = Array.from(
      document.querySelectorAll(
        "main h1, main h2, main h3, main p, main .rounded-2xl, main .border-t.border-b",
      ),
    );

    const platforms = [];
    for (const el of surfaceNodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 55 || r.height < 14) continue;
      if (r.top < 72 || r.top > vh - 85) continue;
      if (r.right > vw - 110 && r.top > vh - 140) continue;

      const left = Math.max(minX, r.left + 4);
      const right = Math.min(maxX, r.right - BOT_SIZE - 4);
      if (right <= left + 12) continue;

      const standY = r.top - BOT_SIZE;
      const hitsTextAbove = textRects.some((t) => {
        if (Math.abs(t.top - r.top) < 3 && Math.abs(t.bottom - r.bottom) < 3) {
          return false;
        }
        return (
          t.bottom > standY + 2 &&
          t.top < r.top - 2 &&
          t.right > left &&
          t.left < right + BOT_SIZE
        );
      });

      if (!hitsTextAbove) {
        platforms.push({ left, right, top: r.top, bottom: r.bottom });
      }
    }
    return platforms;
  }, [getBounds, getTextRects]);

  const resolveTextOverlap = useCallback(
    (p) => {
      const { minX, maxX, floorY } = getBounds();
      const textRects = getTextRects();

      for (const t of textRects) {
        const overlapX = p.x + BOT_SIZE > t.left - 3 && p.x < t.right + 3;
        const overlapY = p.y + BOT_SIZE > t.top + 3 && p.y < t.bottom - 3;

        if (overlapX && overlapY) {
          const topStandY = t.top - BOT_SIZE;
          const blockedAbove = textRects.some(
            (other) =>
              other !== t &&
              other.bottom > topStandY + 2 &&
              other.top < t.top - 2 &&
              other.right > p.x &&
              other.left < p.x + BOT_SIZE,
          );

          if (topStandY >= 64 && !blockedAbove) {
            p.y = topStandY;
            p.vy = 0;
            p.grounded = true;
            p.platform = {
              left: Math.max(minX, t.left + 4),
              right: Math.min(maxX, t.right - BOT_SIZE - 4),
              top: t.top,
              bottom: t.bottom,
            };
          } else {
            const leftMarginX = t.left - BOT_SIZE - 8;
            const rightMarginX = t.right + 8;
            if (leftMarginX >= minX) {
              p.x = leftMarginX;
            } else if (rightMarginX <= maxX) {
              p.x = rightMarginX;
            } else {
              p.y = Math.min(floorY, t.bottom + 4);
            }
          }
        }
      }
    },
    [getBounds, getTextRects],
  );

  const updateBubblePosition = useCallback(() => {
    const p = physRef.current;
    setBubbleAlignRight(p.x > window.innerWidth - 320);
    setBubbleBelow(p.y < 210);
  }, []);

  const showTimedBubble = useCallback(
    (nextTip, durationMs = 0, nextPose = "explain") => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      updateBubblePosition();
      setTip(nextTip);
      setMenuOpen(false);
      setPose(nextPose);

      if (durationMs > 0) {
        autoCloseTimerRef.current = setTimeout(() => {
          setTip(null);
          setPose((prev) =>
            prev === "dizzy" || prev === "wake" || prev === "explain"
              ? "idle"
              : prev,
          );
        }, durationMs);
      }
    },
    [updateBubblePosition],
  );

  // Trigger dizzy reaction when landing after being thrown
  const triggerDizzyLanding = useCallback(() => {
    const p = physRef.current;
    p.wasThrown = false;
    p.walkTargetX = null;
    p.tilt = 0;
    showTimedBubble(
      {
        title: "Ouch! :(",
        text: "Whoa, that was a hard landing! Give me a second to stop spinning...",
        isStatusOnly: true,
      },
      2600,
      "dizzy",
    );
  }, [showTimedBubble]);

  const jumpToward = useCallback(
    (targetX, targetY, platform = null) => {
      const p = physRef.current;
      const { minX, maxX } = getBounds();
      const clampedX = Math.min(Math.max(minX, targetX), maxX);
      const dx = clampedX - p.x;
      const dy = targetY - p.y;

      const flightFrames = Math.min(Math.max(Math.abs(dx) / 5.2, 18), 34);
      p.vx = dx / flightFrames;
      p.vy = dy / flightFrames - 0.5 * GRAVITY * flightFrames;
      p.vy = Math.max(p.vy, -13);
      p.grounded = false;
      p.wasThrown = false;
      p.platform = platform;
      p.walkTargetX = null;
      p.climbTargetY = null;
      setFacing(dx >= 0 ? 1 : -1);
      setPose("jump");
    },
    [getBounds],
  );

  // Place bot camouflaged on the top-left of the Hero role pill, then wake up after 2s
  useEffect(() => {
    const p = physRef.current;
    const { minX, maxX, floorY } = getBounds();
    const spawnBadge = document.querySelector("[data-bot-spawn]");

    if (spawnBadge) {
      const r = spawnBadge.getBoundingClientRect();
      p.x = Math.min(Math.max(minX, r.left + 6), maxX);
      p.y = r.top - BOT_SIZE + 6;
      p.platform = {
        left: Math.max(minX, r.left + 4),
        right: Math.min(maxX, r.right - BOT_SIZE - 4),
        top: r.top + 6,
        bottom: r.bottom,
      };
    } else {
      const platforms = getSafePlatforms();
      if (platforms.length > 0) {
        const heroPlat = platforms[0];
        p.x = Math.min(Math.max(minX, heroPlat.left + 16), maxX);
        p.y = heroPlat.top - BOT_SIZE;
        p.platform = heroPlat;
      } else {
        p.x = Math.min(
          maxX - 32,
          Math.max(minX + 24, window.innerWidth * 0.72),
        );
        p.y = Math.min(floorY, 130);
        p.platform = null;
      }
    }

    p.vx = 0;
    p.vy = 0;
    p.tilt = 0;
    p.grounded = true;
    p.wasThrown = false;

    if (botRef.current) {
      botRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(0deg)`;
    }

    // After 2 seconds of camouflaging on the role pill, wake up and greet the visitor!
    const wakeTimer = setTimeout(() => {
      if (dragRef.current.active) return;
      showTimedBubble(
        {
          title: "Hey there! 👋",
          text: "Welcome to Daryl's portfolio! I was blending in—click me anytime if you have questions.",
          isStatusOnly: true,
        },
        4500,
        "wake",
      );
    }, 2000);

    return () => {
      clearTimeout(wakeTimer);
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    };
  }, [getBounds, getSafePlatforms, showTimedBubble]);

  // Send custom visitor question to existing /api/chat endpoint
  async function handleAskAi(e) {
    e?.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || askingAi) return;

    setAskingAi(true);
    setAiError("");
    setCustomInput("");

    try {
      const contextualContent = buildContextualPrompt(
        trimmed,
        currentSection,
        focusedLabel,
      );

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: contextualContent }],
        }),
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

      showTimedBubble(
        {
          title: trimmed.length > 34 ? `${trimmed.slice(0, 34)}…` : trimmed,
          text: replyText,
          showContactCta: !looksLikeRejection,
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

  const detectCurrentSection = useCallback(() => {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const mid = window.innerHeight * 0.42;
    let activeId = "top";

    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid * 0.5) {
        activeId = sec.id;
      }
    }
    setCurrentSection(activeId);
    return activeId;
  }, []);

  // Main 60fps Rigid-Body Physics + Smooth Stride + Dizzy Landing Solver
  useEffect(() => {
    let rafId;

    const tick = () => {
      const p = physRef.current;
      const d = dragRef.current;
      const { minX, maxX, floorY, vw } = getBounds();

      // Stay completely still while camouflaged ("sleep") or waking up ("wake")
      if (
        !d.active &&
        (poseRef.current === "sleep" || poseRef.current === "wake")
      ) {
        p.vx = 0;
        p.vy = 0;
        p.tilt = 0;
        if (botRef.current) {
          botRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(0deg)`;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (d.active) {
        p.tilt = Math.max(-24, Math.min(24, p.vx * 1.45));
      } else if (p.climbTargetY !== null && p.climbSideX !== null) {
        const dy = p.climbTargetY - p.y;
        p.x += (p.climbSideX - p.x) * 0.2;
        if (Math.abs(dy) > 2) {
          p.y += Math.sign(dy) * Math.min(Math.abs(dy), 2.4);
          stepCounterRef.current += 1;
          if (stepCounterRef.current % 8 === 0) {
            setWalkStep((s) => (s === 0 ? 1 : 0));
          }
          setPose("climb");
        } else {
          p.climbTargetY = null;
          p.climbSideX = null;
          p.vy = -5.2;
          p.vx = facing * 2.1;
          p.grounded = false;
          setPose("jump");
        }
        p.tilt = 0;
      } else {
        const prevY = p.y;
        p.vy += GRAVITY;
        p.x += p.vx;
        p.y += p.vy;

        // Only spin in mid-air if the user actually threw him!
        if (!p.grounded && p.wasThrown && Math.hypot(p.vx, p.vy) > 4.5) {
          p.tilt = (p.tilt + p.vx * 2.4) % 360;
        } else {
          p.tilt *= 0.72;
          if (Math.abs(p.tilt) < 0.5) p.tilt = 0;
        }

        // Wall collisions
        if (p.x < minX) {
          p.x = minX;
          p.vx = Math.abs(p.vx) * BOUNCE;
          setFacing(1);
        } else if (p.x > maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx) * BOUNCE;
          setFacing(-1);
        }

        // Ceiling collision
        if (p.y < 14) {
          p.y = 14;
          p.vy = Math.abs(p.vy) * 0.3;
        }

        // Land on top of headers, paragraphs, or project cards
        let landedOnSurface = false;
        if (p.vy >= 0) {
          const platforms = getSafePlatforms();
          for (const plat of platforms) {
            const standY = plat.top - BOT_SIZE;
            if (
              p.x >= plat.left - 6 &&
              p.x <= plat.right + 6 &&
              prevY <= standY + 10 &&
              p.y >= standY
            ) {
              p.y = standY;
              if (p.vy > 4.2) {
                p.vy = -p.vy * (BOUNCE * 0.55);
              } else {
                p.vy = 0;
                p.grounded = true;
                p.platform = plat;
                if (p.wasThrown) triggerDizzyLanding();
              }
              p.vx *= FRICTION;
              landedOnSurface = true;
              break;
            }
          }
        }

        // Bottom viewport floor collision
        const effectiveFloorY = p.x > vw - 115 ? floorY - 76 : floorY;
        if (!landedOnSurface && p.y >= effectiveFloorY) {
          p.y = effectiveFloorY;
          if (p.vy > 4.5) {
            p.vy = -p.vy * BOUNCE;
          } else {
            p.vy = 0;
            p.grounded = true;
            p.platform = null;
            if (p.wasThrown) triggerDizzyLanding();
          }
          p.vx *= FRICTION;
        }

        if (p.grounded || Math.abs(p.vy) < 2) {
          resolveTextOverlap(p);
        }

        // Smooth walking stride when grounded and not dizzy/chatting
        if (p.grounded && !menuOpen && poseRef.current !== "dizzy") {
          p.vx *= 0.8;

          if (p.platform) {
            if (p.x < p.platform.left - 4 || p.x > p.platform.right + 4) {
              p.grounded = false;
              p.platform = null;
              p.walkTargetX = null;
            }
          }

          if (p.walkTargetX !== null) {
            const distToWalk = p.walkTargetX - p.x;
            if (Math.abs(distToWalk) > 2) {
              const walkSpeed = 1.35;
              p.x += Math.sign(distToWalk) * walkSpeed;
              setFacing(distToWalk > 0 ? 1 : -1);
              stepCounterRef.current += 1;
              if (stepCounterRef.current % 8 === 0) {
                setWalkStep((s) => (s === 0 ? 1 : 0));
              }
              setPose("walk");
            } else {
              p.walkTargetX = null;
              setPose(tip ? "explain" : "idle");
            }
          } else if (Math.abs(p.vx) < 0.2 && Math.abs(p.vy) < 0.2) {
            setPose((prev) =>
              prev === "jump" || prev === "fall" || prev === "drag"
                ? tip
                  ? "explain"
                  : "idle"
                : prev,
            );
          }
        } else if (!p.grounded && p.vy > 2.5) {
          setPose("fall");
        }
      }

      if (botRef.current) {
        botRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.tilt.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    facing,
    getBounds,
    getSafePlatforms,
    menuOpen,
    resolveTextOverlap,
    tip,
    triggerDizzyLanding,
  ]);

  // Drag & Throw Handlers: Immediately closes open bubble when dragged!
  const handlePointerDown = (e) => {
    if (e.target.closest("[data-bot-bubble]")) return;

    e.preventDefault();
    if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);

    setTip(null);
    setMenuOpen(false);
    setAiError("");

    const p = physRef.current;
    p.grounded = false;
    p.platform = null;
    p.walkTargetX = null;
    p.climbTargetY = null;
    p.wasThrown = false;

    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - p.x,
      offsetY: e.clientY - p.y,
      history: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
    };
    setPose("drag");
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      const p = physRef.current;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };

      const cx = p.x + BOT_SIZE / 2;
      const cy = p.y + BOT_SIZE / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      setEyeOffset({
        x: Math.cos(angle) * 2.4,
        y: Math.sin(angle) * 1.8,
      });

      const d = dragRef.current;
      if (d.active) {
        if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
          d.moved = true;
        }

        const { minX, maxX, floorY } = getBounds();
        const nextX = Math.min(Math.max(minX, e.clientX - d.offsetX), maxX);
        const nextY = Math.min(Math.max(12, e.clientY - d.offsetY), floorY);

        p.vx = nextX - p.x;
        p.vy = nextY - p.y;
        p.x = nextX;
        p.y = nextY;

        if (Math.abs(p.vx) > 0.8) {
          setFacing(p.vx > 0 ? 1 : -1);
        }

        const now = performance.now();
        d.history.push({ x: e.clientX, y: e.clientY, t: now });
        if (d.history.length > 5) d.history.shift();
        return;
      }

      // Do not follow mouse while camouflaged, waking up, chatting, or dizzy
      if (
        menuOpen ||
        poseRef.current === "dizzy" ||
        poseRef.current === "sleep" ||
        poseRef.current === "wake"
      ) {
        return;
      }

      clearTimeout(mouseFollowTimerRef.current);
      mouseFollowTimerRef.current = setTimeout(() => {
        if (
          dragRef.current.active ||
          menuOpen ||
          poseRef.current === "dizzy" ||
          poseRef.current === "sleep" ||
          poseRef.current === "wake"
        ) {
          return;
        }
        const { minX, maxX, vw } = getBounds();
        const safeRight = Math.min(maxX, vw - 125);
        const desiredX = Math.min(
          Math.max(minX, lastMousePosRef.current.x - BOT_SIZE / 2),
          safeRight,
        );

        if (p.grounded && p.platform) {
          const withinPlatX = Math.min(
            Math.max(p.platform.left, desiredX),
            p.platform.right,
          );
          if (Math.abs(withinPlatX - p.x) > 10) {
            p.walkTargetX = withinPlatX;
          }
          if (Math.abs(lastMousePosRef.current.y - p.y) > 120) {
            const platforms = getSafePlatforms();
            if (platforms.length > 0) {
              platforms.sort(
                (a, b) =>
                  Math.abs(a.top - BOT_SIZE - lastMousePosRef.current.y) -
                  Math.abs(b.top - BOT_SIZE - lastMousePosRef.current.y),
              );
              const best = platforms[0];
              const landingX = Math.min(
                Math.max(best.left, desiredX),
                best.right,
              );
              jumpToward(landingX, best.top - BOT_SIZE, best);
            }
          }
        } else if (p.grounded && !p.platform) {
          if (Math.abs(desiredX - p.x) > 14) {
            p.walkTargetX = desiredX;
          }
        }
      }, 650);
    };

    const handlePointerUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;

      if (!d.moved) {
        setAiError("");
        updateBubblePosition();
        setMenuOpen(true);
        setPose("idle");
        return;
      }

      const p = physRef.current;
      if (d.history.length >= 2) {
        const first = d.history[0];
        const last = d.history[d.history.length - 1];
        const dt = Math.max(last.t - first.t, 16);
        p.vx = Math.max(-22, Math.min(22, ((last.x - first.x) / dt) * 16));
        p.vy = Math.max(-22, Math.min(22, ((last.y - first.y) / dt) * 16));
      }

      if (Math.hypot(p.vx, p.vy) > 6.5) {
        p.wasThrown = true;
      }
      setPose("jump");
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
      clearTimeout(mouseFollowTimerRef.current);
    };
  }, [getBounds, getSafePlatforms, jumpToward, menuOpen, updateBubblePosition]);

  // Track hovered card/pill silently for context when user clicks bot
  useEffect(() => {
    const handleMouseOver = (e) => {
      const interactiveEl = e.target.closest(
        "main li.rounded-full, main .rounded-2xl",
      );
      if (!interactiveEl) return;
      const elementTip = getTipForElement(interactiveEl);
      if (elementTip) {
        setFocusedLabel(elementTip.title);
      }
    };

    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  // Smooth Scroll Coupling
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      detectCurrentSection();

      if (dragRef.current.active || Math.abs(deltaY) < 1) return;

      // If visitor starts scrolling during sleep/wake, wake him up immediately
      if (poseRef.current === "sleep" || poseRef.current === "wake") {
        setPose("idle");
      }

      const p = physRef.current;
      const { vh, minX, maxX } = getBounds();

      if (p.platform) {
        p.y -= deltaY;
        p.platform.top -= deltaY;
        p.platform.bottom -= deltaY;

        if (p.y < 70 || p.y > vh - 82) {
          p.platform = null;
          p.grounded = false;
          const platforms = getSafePlatforms();
          if (platforms.length > 0) {
            const next = platforms[0];
            jumpToward(next.left + 14, next.top - BOT_SIZE, next);
          } else {
            p.vy = deltaY > 0 ? -7 : -3.5;
            setPose("jump");
          }
        }
      } else if (p.grounded) {
        if (Math.abs(deltaY) > 14) {
          p.grounded = false;
          p.vy = -Math.min(7, Math.abs(deltaY) * 0.22);
          setPose("jump");
        }
      }

      if (deltaY < 0) {
        scrollUpAccumRef.current += Math.abs(deltaY);
        if (scrollUpAccumRef.current > 140 && p.climbTargetY === null) {
          scrollUpAccumRef.current = 0;
          const platforms = getSafePlatforms();
          const climbable = platforms.find((pl) => pl.bottom - pl.top >= 75);
          if (climbable) {
            const sideX =
              climbable.left - BOT_SIZE * 0.55 >= minX
                ? climbable.left - BOT_SIZE * 0.55
                : Math.min(climbable.right + BOT_SIZE * 0.45, maxX);
            p.grounded = false;
            p.platform = null;
            p.climbSideX = sideX;
            p.climbTargetY = climbable.top - BOT_SIZE;
            setFacing(sideX < climbable.left ? 1 : -1);
          }
        }
      } else {
        scrollUpAccumRef.current = 0;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [detectCurrentSection, getBounds, getSafePlatforms, jumpToward]);

  const handleQuickQuestion = (q) => {
    if (q.action === "explain_current") {
      const secTip = SECTION_TIPS[currentSection] || SECTION_TIPS.top;
      showTimedBubble(secTip, 0, "explain");
      return;
    }
    showTimedBubble(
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
        transform: `translate3d(${physRef.current.x}px, ${physRef.current.y}px, 0)`,
      }}
      className={`fixed top-0 left-0 z-[80] select-none pointer-events-none will-change-transform transition-[opacity] duration-700 ${
        pose === "sleep" ? "opacity-20" : "opacity-100"
      }`}
    >
      {/* Speech Bubble / Interactive Ask Question Menu */}
      {(tip || menuOpen) && (
        <div
          data-bot-bubble
          className={`pointer-events-auto absolute w-72 sm:w-80 rounded-2xl bg-surface/95 backdrop-blur-md border border-line shadow-xl p-3.5 text-left transition-all duration-200 ${
            bubbleBelow ? "top-[48px]" : "bottom-[48px]"
          } ${bubbleAlignRight ? "right-0" : "left-0"}`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent truncate">
              <Sparkles size={12} className="shrink-0" />
              <span className="truncate">
                {menuOpen ? "Ask Portfolio Guide" : tip?.title}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (autoCloseTimerRef.current)
                  clearTimeout(autoCloseTimerRef.current);
                setTip(null);
                setMenuOpen(false);
                setAiError("");
                setPose("idle");
              }}
              aria-label="Close guide bubble"
              className="p-1 rounded-md text-faint hover:text-text transition-colors shrink-0"
            >
              <X size={13} />
            </button>
          </div>

          {menuOpen ? (
            <div className="space-y-2 mt-2">
              <p className="text-xs text-muted">
                Tap a question or ask anything about Daryl's work:
              </p>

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
                onSubmit={handleAskAi}
                className="pt-2 border-t border-line flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  disabled={askingAi}
                  placeholder="Ask about a project or tech stack..."
                  className="flex-1 min-w-0 rounded-lg bg-bg border border-line px-2.5 py-1.5 text-xs text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
                />
                <button
                  type="submit"
                  disabled={askingAi || !customInput.trim()}
                  aria-label="Ask AI guide"
                  className="shrink-0 w-7 h-7 rounded-full bg-text text-bg flex items-center justify-center disabled:opacity-40 hover:bg-accent transition-colors"
                >
                  {askingAi ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Send size={12} />
                  )}
                </button>
              </form>

              {aiError && (
                <p className="font-mono text-[11px] text-red-400">{aiError}</p>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-muted leading-relaxed">{tip.text}</p>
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
                    ← Back to questions
                  </button>
                  {tip.showContactCta && (
                    <button
                      type="button"
                      onClick={() => {
                        setTip(null);
                        setMenuOpen(false);
                        openContactModal();
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1 rounded-full bg-text text-bg hover:bg-accent transition-colors"
                    >
                      Message Daryl
                      <ArrowUpRight size={11} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Draggable, Throwable, Walking SVG Robot (Camouflages on Hero Role Pill before waking up) */}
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
        aria-label="Interactive portfolio guide robot (click to ask, drag to throw)"
        title="Click to ask a question · Drag & throw me!"
        className={`pointer-events-auto group relative w-[40px] h-[40px] flex items-center justify-center touch-none focus:outline-none transition-all duration-700 ${
          pose === "sleep"
            ? "scale-90 grayscale"
            : pose === "drag"
              ? "cursor-grabbing scale-110"
              : "cursor-grab scale-100"
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          className={`w-[40px] h-[40px] overflow-visible drop-shadow-md transition-transform duration-200 ${
            pose === "sleep"
              ? "translate-y-1.5 scale-y-90"
              : pose === "jump"
                ? "scale-x-90 scale-y-110"
                : pose === "dizzy"
                  ? "animate-bounce"
                  : pose === "walk"
                    ? walkStep === 0
                      ? "-translate-y-0.5"
                      : "translate-y-0"
                    : ""
          }`}
          style={{
            transform: `${facing === -1 ? "scaleX(-1)" : "scaleX(1)"}`,
          }}
        >
          {/* Ground contact shadow */}
          <ellipse
            cx="32"
            cy="60"
            rx={
              pose === "jump" || pose === "drag" || pose === "fall" ? "6" : "14"
            }
            ry="2.8"
            className="fill-black/25 transition-all duration-150"
          />

          {/* Dizzy Orbiting Stars above head when pose === "dizzy" */}
          {pose === "dizzy" && (
            <g className="animate-pulse">
              <circle cx="16" cy="8" r="2.2" className="fill-accent" />
              <circle cx="48" cy="10" r="2.2" className="fill-accent" />
              <circle cx="32" cy="2" r="1.8" className="fill-text" />
            </g>
          )}

          {/* Antenna (tucked low while camouflaged, pops up when awake) */}
          <line
            x1="32"
            y1="14"
            x2="32"
            y2={pose === "sleep" ? "11" : "6"}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="text-text transition-all duration-500"
          />
          {pose !== "sleep" && (
            <>
              <circle
                cx="32"
                cy="5"
                r="3.5"
                className={
                  tip || menuOpen || askingAi
                    ? "fill-accent animate-ping"
                    : "fill-accent"
                }
              />
              <circle cx="32" cy="5" r="3" className="fill-accent" />
            </>
          )}

          {/* Left Arm */}
          <rect
            x="8"
            y={
              pose === "drag" || pose === "fall" || pose === "wake"
                ? "20"
                : pose === "climb"
                  ? walkStep === 0
                    ? "21"
                    : "33"
                  : pose === "walk"
                    ? walkStep === 0
                      ? "31"
                      : "36"
                    : "34"
            }
            width="6"
            height="13"
            rx="3"
            className="fill-surface stroke-line transition-all duration-150"
            strokeWidth="2"
          />

          {/* Right Arm */}
          <rect
            x="50"
            y={
              pose === "drag" || pose === "fall"
                ? "20"
                : pose === "climb"
                  ? walkStep === 0
                    ? "33"
                    : "21"
                  : pose === "walk"
                    ? walkStep === 0
                      ? "36"
                      : "31"
                    : "34"
            }
            width="6"
            height="13"
            rx="3"
            className="fill-surface stroke-line transition-all duration-150"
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

          {/* Expressive Visor Eyes: Sleep (closed lines), Dizzy (X_X), Drag/Fall (wide), Wake (happy arcs), or Cursor-Tracking */}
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
          ) : pose === "dizzy" ? (
            <g
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="text-accent"
            >
              <line x1="23.5" y1="25" x2="29.5" y2="31" />
              <line x1="29.5" y1="25" x2="23.5" y2="31" />
              <line x1="34.5" y1="25" x2="40.5" y2="31" />
              <line x1="40.5" y1="25" x2="34.5" y2="31" />
            </g>
          ) : pose === "drag" || pose === "fall" ? (
            <g>
              <circle cx="26.5" cy="28" r="3.4" className="fill-accent" />
              <circle cx="37.5" cy="28" r="3.4" className="fill-accent" />
              <circle cx="27.3" cy="27" r="1.1" className="fill-bg" />
              <circle cx="38.3" cy="27" r="1.1" className="fill-bg" />
            </g>
          ) : pose === "wake" ? (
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

          {/* Subtle Chest Status Bar */}
          <rect
            x="25"
            y="40"
            width="14"
            height="2.5"
            rx="1.25"
            className={pose === "sleep" ? "fill-muted/40" : "fill-accent/80"}
          />

          {/* Left Foot */}
          <rect
            x="21"
            y={
              pose === "walk" || pose === "climb"
                ? walkStep === 0
                  ? "45"
                  : "49"
                : pose === "jump"
                  ? "45"
                  : "48"
            }
            width="7"
            height="8"
            rx="3.5"
            className="fill-text stroke-line transition-all duration-100"
            strokeWidth="1.5"
          />

          {/* Right Foot */}
          <rect
            x="36"
            y={
              pose === "walk" || pose === "climb"
                ? walkStep === 0
                  ? "49"
                  : "45"
                : pose === "jump"
                  ? "46"
                  : "48"
            }
            width="7"
            height="8"
            rx="3.5"
            className="fill-text stroke-line transition-all duration-100"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
