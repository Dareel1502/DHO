import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Lock,
  ShieldCheck,
  Users,
  Mail,
  Activity,
  ArrowLeft,
  RefreshCw,
  Trash2,
  LogOut,
  Globe,
  Smartphone,
  Monitor,
  Loader2,
  Radar,
  LayoutDashboard,
  Briefcase,
  Sparkles,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Reply,
  Send,
} from "lucide-react";
import OutsearchTab from "./OutsearchTab";
import HiveTab from "./HiveTab";

const TOKEN_KEY = "daryl_admin_token";

export default function AdminPanel({ onExit }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || "",
  );
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState("overview");
  const [visitedTabs, setVisitedTabs] = useState({ overview: true });
  const [loadingData, setLoadingData] = useState(false);
  const [data, setData] = useState({
    connected: true,
    totalViews: 0,
    visitors: [],
    messages: [],
    activity: [],
  });
  const [leads, setLeads] = useState([]);
  const [hiveJobs, setHiveJobs] = useState([]);

  // Live background activity states for Outsearch & The Hive
  const [hiveBusy, setHiveBusy] = useState(false);
  const [outsearchBusy, setOutsearchBusy] = useState(false);

  // Client Reply Modal State (sends via pysnc15@gmail.com)
  const [replyTarget, setReplyTarget] = useState(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [draftingReply, setDraftingReply] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyNotice, setReplyNotice] = useState("");

  const fetchingRef = useRef(false);
  const prevOutsearchBusyRef = useRef(false);
  const prevHiveBusyRef = useRef(false);

  useEffect(() => {
    setVisitedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
  }, [tab]);

  const fetchDashboard = useCallback(
    async (activeToken = token) => {
      if (!activeToken || fetchingRef.current) return;
      fetchingRef.current = true;
      setLoadingData(true);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      try {
        const headers = { Authorization: `Bearer ${activeToken}` };

        // 1. Fetch Portfolio Telemetry first
        const adminRes = await fetch("/api/admin", {
          headers,
          signal: controller.signal,
        });

        if (adminRes.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken("");
          return;
        }

        if (adminRes.ok) {
          const json = await adminRes.json();
          setData(json);
        }

        // 2. Fetch active Outsearch Leads second
        const leadsRes = await fetch("/api/leads", {
          headers,
          signal: controller.signal,
        }).catch(() => null);

        if (leadsRes && leadsRes.ok) {
          const leadsJson = await leadsRes.json();
          const active = Array.isArray(leadsJson.leads)
            ? leadsJson.leads.filter((l) => !l.deletedAt && !l.deleted_at)
            : [];
          setLeads(active);
        }

        // 3. Fetch active Hive Jobs third
        const hiveRes = await fetch("/api/hive", {
          headers,
          signal: controller.signal,
        }).catch(() => null);

        if (hiveRes && hiveRes.ok) {
          const hiveJson = await hiveRes.json();
          const active = Array.isArray(hiveJson.jobs)
            ? hiveJson.jobs.filter((j) => !j.deletedAt && !j.deleted_at)
            : [];
          setHiveJobs(active);
        }
      } catch {
        // Abort or transient network error — always release Syncing spinner
      } finally {
        clearTimeout(timeoutId);
        fetchingRef.current = false;
        setLoadingData(false);
      }
    },
    [token],
  );

  // Fetch on login and whenever switching back to Overview
  useEffect(() => {
    if (token && tab === "overview") {
      fetchDashboard(token);
    }
  }, [token, tab, fetchDashboard]);

  // Pure state setters so child tabs never trigger side effects inside setState updaters
  const handleOutsearchBusyChange = useCallback((busy) => {
    setOutsearchBusy(Boolean(busy));
  }, []);

  const handleHiveBusyChange = useCallback((busy) => {
    setHiveBusy(Boolean(busy));
  }, []);

  // Refresh telemetry cleanly once after a background scrape/scan completes while on Overview
  useEffect(() => {
    const outsearchFinished = prevOutsearchBusyRef.current && !outsearchBusy;
    const hiveFinished = prevHiveBusyRef.current && !hiveBusy;

    prevOutsearchBusyRef.current = outsearchBusy;
    prevHiveBusyRef.current = hiveBusy;

    if ((outsearchFinished || hiveFinished) && token && tab === "overview") {
      fetchDashboard(token);
    }
  }, [outsearchBusy, hiveBusy, token, tab, fetchDashboard]);

  // Live active list callbacks from child tabs (keeps sidebar badges & Overview in sync)
  const handleOutsearchLeadsChange = useCallback((activeLeads) => {
    setLeads(
      Array.isArray(activeLeads)
        ? activeLeads.filter((l) => !l.deletedAt && !l.deleted_at)
        : [],
    );
  }, []);

  const handleHiveJobsChange = useCallback((activeJobs) => {
    setHiveJobs(
      Array.isArray(activeJobs)
        ? activeJobs.filter((j) => !j.deletedAt && !j.deleted_at)
        : [],
    );
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!pin.trim() || loggingIn) return;
    setLoggingIn(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", pin: pin.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Incorrect Admin Secret PIN.");
      }
      sessionStorage.setItem(TOKEN_KEY, json.token);
      setToken(json.token);
      setPin("");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleDeleteMessage = async (id) => {
    await fetch("/api/admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "delete_message", id }),
    });
    setData((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  const openReplyModal = (msg) => {
    setReplyTarget(msg);
    setReplySubject(`Re: Your message on Daryl Hans Ocao's Portfolio`);
    setReplyBody(
      `Hi ${msg.name},\n\nThanks for reaching out! I reviewed your message and would love to help.\n\nBest,\nDaryl Hans Ocao\nhttps://portfolio-darylhs.vercel.app`,
    );
  };

  const handleAiDraftReply = async () => {
    if (!replyTarget) return;
    setDraftingReply(true);
    try {
      const res = await fetch("/api/messages/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          generateDraft: true,
          clientName: replyTarget.name,
          toEmail: replyTarget.email,
          originalMessage: replyTarget.message,
        }),
      });
      const json = await res.json();
      if (json.subject) setReplySubject(json.subject);
      if (json.body) setReplyBody(json.body);
    } finally {
      setDraftingReply(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch("/api/messages/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: replyTarget.id,
          toEmail: replyTarget.email,
          clientName: replyTarget.name,
          subject: replySubject,
          body: replyBody,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Reply failed");

      setData((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === replyTarget.id
            ? { ...m, replied: true, repliedAt: new Date().toISOString() }
            : m,
        ),
      }));
      setReplyNotice(
        `Reply sent via pysnc15@gmail.com to ${replyTarget.email}`,
      );
      setReplyTarget(null);
      setTimeout(() => setReplyNotice(""), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSendingReply(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
  };

  const formatTime = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Derived Outsearch, Hive & Traffic Analytics for Overview (active records only)
  const analytics = useMemo(() => {
    const activeLeads = leads.filter((l) => !l.deletedAt && !l.deleted_at);
    const activeHiveJobs = hiveJobs.filter(
      (j) => !j.deletedAt && !j.deleted_at,
    );

    const totalLeads = activeLeads.length;
    const newLeads = activeLeads.filter((l) => l.status === "new").length;
    const contactedLeads = activeLeads.filter(
      (l) => l.status === "contacted",
    ).length;
    const followedUpLeads = activeLeads.filter(
      (l) => l.status === "followed_up",
    ).length;
    const wonOrReplied = activeLeads.filter(
      (l) => l.status === "replied" || l.status === "won",
    ).length;
    const dueFollowUps = activeLeads.filter((l) => l.followUpDue).length;
    const criticalAlerts = activeLeads.filter(
      (l) => l.severity === "CRITICAL",
    ).length;
    const highAlerts = activeLeads.filter((l) => l.severity === "HIGH").length;
    const noWebsiteCount = activeLeads.filter((l) => !l.website).length;

    const totalHiveJobs = activeHiveJobs.length;
    const hiveVerified = activeHiveJobs.filter(
      (j) => j.verdict === "VERIFIED",
    ).length;
    const hiveScamsBlocked = activeHiveJobs.filter(
      (j) => j.verdict === "SCAM" || j.status === "rejected_scam",
    ).length;
    const hiveDrafted = activeHiveJobs.filter(
      (j) => j.status === "drafted",
    ).length;
    const hiveApplied = activeHiveJobs.filter(
      (j) => j.status === "applied",
    ).length;
    const hiveReplied = activeHiveJobs.filter(
      (j) => j.status === "replied" || j.status === "interview",
    ).length;
    const avgLegitimacy =
      totalHiveJobs > 0
        ? Math.round(
            activeHiveJobs.reduce(
              (acc, j) => acc + Number(j.legitimacy_score || 0),
              0,
            ) / totalHiveJobs,
          )
        : 0;

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const vCount = data.visitors.filter((v) =>
        (v.time || "").startsWith(key),
      ).length;
      const aCount = data.activity.filter((a) =>
        (a.time || "").startsWith(key),
      ).length;
      days.push({ key, label, visitors: vCount, activity: aCount });
    }
    const maxDayVal = Math.max(
      1,
      ...days.map((d) => Math.max(d.visitors, d.activity)),
    );

    const pipelineStages = [
      { label: "New / Unpitched", count: newLeads, color: "bg-amber-400" },
      { label: "Waiting Response", count: contactedLeads, color: "bg-sky-400" },
      {
        label: "7-Day Follow-Up",
        count: followedUpLeads,
        color: "bg-purple-400",
      },
      { label: "Replied / Won", count: wonOrReplied, color: "bg-emerald-400" },
    ];
    const maxStageCount = Math.max(1, ...pipelineStages.map((s) => s.count));

    const hiveStages = [
      { label: "Verified Roles", count: hiveVerified, color: "bg-amber-400" },
      { label: "Pitch Drafted", count: hiveDrafted, color: "bg-sky-400" },
      {
        label: "Applied & Watching",
        count: hiveApplied,
        color: "bg-purple-400",
      },
      {
        label: "Employer Replied",
        count: hiveReplied,
        color: "bg-emerald-400",
      },
    ];
    const maxHiveStageCount = Math.max(1, ...hiveStages.map((s) => s.count));

    return {
      totalLeads,
      newLeads,
      contactedLeads,
      followedUpLeads,
      wonOrReplied,
      dueFollowUps,
      criticalAlerts,
      highAlerts,
      noWebsiteCount,
      totalHiveJobs,
      hiveVerified,
      hiveScamsBlocked,
      hiveDrafted,
      hiveApplied,
      hiveReplied,
      avgLegitimacy,
      days,
      maxDayVal,
      pipelineStages,
      maxStageCount,
      hiveStages,
      maxHiveStageCount,
    };
  }, [leads, hiveJobs, data.visitors, data.activity]);

  if (!token) {
    return (
      <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-8 shadow-2xl">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent transition-colors mb-6"
          >
            <ArrowLeft size={14} />
            Back to Portfolio
          </button>

          <div className="w-11 h-11 rounded-xl bg-bg border border-line flex items-center justify-center text-accent mb-5">
            <Lock size={20} />
          </div>

          <h1 className="font-display text-2xl text-text mb-1.5">
            Admin Access
          </h1>
          <p className="text-sm text-muted mb-6">
            Enter your Admin Secret PIN to monitor visitors, messages, and live
            outreach engines.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-mono text-xs text-muted mb-2">
                SECRET PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-bg border border-line px-4 py-3 font-mono text-base tracking-widest text-text placeholder:text-faint focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            {authError && (
              <p className="font-mono text-xs text-red-400">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !pin.trim()}
              className="w-full py-3 rounded-xl bg-text text-bg font-medium text-sm hover:bg-accent transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {loggingIn ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Verifying PIN...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} />
                  Unlock Dashboard
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navSections = [
    {
      title: "Command",
      items: [{ id: "overview", label: "Overview", icon: LayoutDashboard }],
    },
    {
      title: "Growth Engines",
      items: [
        {
          id: "outsearch",
          label: "Outsearch",
          icon: Radar,
          isRunning: outsearchBusy,
          runningLabel: "Scraping...",
          badge: analytics.totalLeads,
          accent: true,
        },
        {
          id: "hive",
          label: "The Hive",
          icon: Briefcase,
          isRunning: hiveBusy,
          runningLabel: "Scanning...",
          badge: analytics.totalHiveJobs,
          accent: true,
        },
      ],
    },
    {
      title: "Portfolio Telemetry",
      items: [
        {
          id: "messages",
          label: "Messages",
          icon: Mail,
          badge: data.messages.length,
        },
        {
          id: "visitors",
          label: "Visitors",
          icon: Users,
          badge: data.visitors.length,
        },
        {
          id: "activity",
          label: "Activity",
          icon: Activity,
          badge: data.activity.length,
        },
      ],
    },
  ];

  const allFlatNav = navSections.flatMap((s) => s.items);

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col lg:flex-row">
      {/* LEFT SIDEBAR NAVIGATION (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-line bg-surface/60 backdrop-blur-md z-30">
        <div className="px-6 h-16 flex items-center justify-between border-b border-line">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 font-mono text-sm text-text hover:text-accent transition-colors"
          >
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span>daryl.ocao</span>
            <span className="text-faint">/</span>
            <span className="text-xs text-accent">os</span>
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              <p className="px-3 font-mono text-[10px] uppercase tracking-widest text-faint">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl font-mono text-xs transition-all ${
                        active
                          ? "bg-text text-bg font-medium shadow-sm"
                          : item.accent
                            ? "text-accent hover:bg-bg/80"
                            : "text-muted hover:text-text hover:bg-bg/60"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon size={15} />
                        {item.label}
                      </span>

                      {item.isRunning ? (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            active
                              ? "bg-bg/20 text-bg"
                              : "border border-accent/40 bg-accent/15 text-accent"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />
                          {item.runningLabel}
                        </span>
                      ) : (
                        item.badge !== undefined &&
                        item.badge !== null && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] ${
                              active
                                ? "bg-bg/15 text-bg"
                                : "bg-bg border border-line text-muted"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Live Engine Status Pill in Sidebar */}
        {(hiveBusy || outsearchBusy) && (
          <div className="mx-4 mb-3 rounded-xl border border-accent/40 bg-accent/10 p-3 font-mono text-[11px] text-accent space-y-1">
            <div className="flex items-center gap-2 font-medium">
              <Loader2 size={13} className="animate-spin shrink-0" />
              <span>Active Background Tasks</span>
            </div>
            {hiveBusy && (
              <p className="text-[10px] text-muted pl-5">
                - The Hive scanning job boards...
              </p>
            )}
            {outsearchBusy && (
              <p className="text-[10px] text-muted pl-5">
                - Outsearch scraping local leads...
              </p>
            )}
          </div>
        )}

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-line space-y-2">
          <button
            type="button"
            onClick={() => fetchDashboard()}
            disabled={loadingData || outsearchBusy || hiveBusy}
            className="w-full h-9 inline-flex items-center justify-center gap-2 font-mono text-xs px-3 rounded-xl bg-bg border border-line text-text hover:border-accent disabled:opacity-60 transition-colors"
          >
            <RefreshCw
              size={13}
              className={`shrink-0 ${loadingData ? "animate-spin text-accent" : ""}`}
            />
            <span>{loadingData ? "Syncing..." : "Sync All Data"}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-1.5 font-mono text-xs px-3 py-2 rounded-xl border border-line text-muted hover:text-text hover:border-accent transition-colors"
            >
              <ArrowLeft size={13} />
              Portfolio
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 font-mono text-xs px-3 py-2 rounded-xl border border-line text-muted hover:text-red-400 hover:border-red-400/50 transition-colors"
            >
              <LogOut size={13} />
              Lock
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="lg:hidden sticky top-0 z-30 bg-bg/90 backdrop-blur-md border-b border-line">
        <div className="px-5 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 font-mono text-xs text-text"
          >
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span>daryl.ocao / admin</span>
          </button>
          <div className="flex items-center gap-2">
            {(hiveBusy || outsearchBusy) && (
              <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[10px] text-accent">
                <Loader2 size={11} className="animate-spin" />
                Running
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchDashboard()}
              disabled={loadingData || outsearchBusy || hiveBusy}
              className="p-2 rounded-lg border border-line bg-surface text-text disabled:opacity-60"
            >
              <RefreshCw
                size={13}
                className={loadingData ? "animate-spin text-accent" : ""}
              />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-lg border border-line bg-surface text-muted"
            >
              <LogOut size={13} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto px-5 py-2 border-t border-line/60">
          {allFlatNav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-1.5 rounded-full transition-colors ${
                tab === item.id
                  ? "bg-text text-bg font-medium"
                  : "bg-surface text-muted border border-line"
              }`}
            >
              {item.isRunning && (
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-ping" />
              )}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
          {!data.connected && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 font-mono">
              Storage not connected yet: Connect Supabase environment variables
              so visitor, message, Outsearch & Hive logs persist across
              sessions.
            </div>
          )}

          {/* TAB 1: OUTSEARCH (Lazy mount on first visit, stays alive afterward) */}
          {visitedTabs.outsearch && (
            <div className={tab === "outsearch" ? "block" : "hidden"}>
              <OutsearchTab
                token={token}
                onBusyChange={handleOutsearchBusyChange}
                onLeadsChange={handleOutsearchLeadsChange}
              />
            </div>
          )}

          {/* TAB 2: THE HIVE (Lazy mount on first visit, stays alive afterward) */}
          {visitedTabs.hive && (
            <div className={tab === "hive" ? "block" : "hidden"}>
              <HiveTab
                token={token}
                onBusyChange={handleHiveBusyChange}
                onJobsChange={handleHiveJobsChange}
              />
            </div>
          )}

          {/* TAB 3: OVERVIEW (Unified Analytics, Graphs & Status Report) */}
          {tab === "overview" && (
            <>
              <div className="rounded-2xl border border-line bg-surface p-6 sm:p-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
                      Unified Command Brief
                    </span>
                    <h1 className="font-display text-2xl text-text mt-0.5">
                      System Overview & Live Report
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setTab("outsearch")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-bg px-4 py-1.5 font-mono text-xs text-accent hover:bg-accent hover:text-bg transition-colors"
                    >
                      {outsearchBusy ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Radar size={13} />
                      )}
                      {outsearchBusy
                        ? "Outsearch Running..."
                        : "Open Outsearch"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("hive")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-bg px-4 py-1.5 font-mono text-xs text-accent hover:bg-accent hover:text-bg transition-colors"
                    >
                      {hiveBusy ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Briefcase size={13} />
                      )}
                      {hiveBusy ? "The Hive Scanning..." : "Open The Hive"}
                    </button>
                  </div>
                </div>

                {/* Short Executive Update Report */}
                <div className="rounded-xl border border-line bg-bg/90 p-4 font-mono text-xs leading-relaxed text-muted space-y-1.5">
                  <p className="text-text font-medium">
                    ▸ Live Status Summary:
                  </p>
                  <p>
                    - <span className="text-text">Outsearch Pipeline:</span>{" "}
                    {outsearchBusy && (
                      <span className="text-accent font-medium">
                        [SCRAPING IN PROGRESS]{" "}
                      </span>
                    )}
                    {analytics.totalLeads === 0 ? (
                      <>
                        No leads queued yet — launch a search in{" "}
                        <button
                          type="button"
                          onClick={() => setTab("outsearch")}
                          className="text-accent underline"
                        >
                          Outsearch
                        </button>{" "}
                        to populate local prospects.
                      </>
                    ) : (
                      <>
                        Tracking{" "}
                        <span className="text-accent">
                          {analytics.totalLeads} local businesses
                        </span>{" "}
                        ({analytics.newLeads} unpitched,{" "}
                        {analytics.contactedLeads} waiting for response,{" "}
                        {analytics.wonOrReplied} replied/won).{" "}
                        {analytics.criticalAlerts > 0 && (
                          <span className="text-red-400">
                            {analytics.criticalAlerts} CRITICAL alerts
                          </span>
                        )}{" "}
                        {analytics.dueFollowUps > 0 && (
                          <span className="text-amber-300">
                            · {analytics.dueFollowUps} leads due for 7-day
                            follow-up!
                          </span>
                        )}
                      </>
                    )}
                  </p>
                  <p>
                    - <span className="text-text">The Hive Job Swarm:</span>{" "}
                    {hiveBusy && (
                      <span className="text-accent font-medium">
                        [SCANNING JOB BOARDS]{" "}
                      </span>
                    )}
                    {analytics.totalHiveJobs === 0 ? (
                      <>
                        No roles scouted yet — deploy your BeeBots in{" "}
                        <button
                          type="button"
                          onClick={() => setTab("hive")}
                          className="text-accent underline"
                        >
                          The Hive
                        </button>{" "}
                        to scan 7 job archives.
                      </>
                    ) : (
                      <>
                        Scouted{" "}
                        <span className="text-accent">
                          {analytics.totalHiveJobs} roles
                        </span>{" "}
                        ({analytics.hiveVerified} verified,{" "}
                        {analytics.hiveDrafted} pitched, {analytics.hiveApplied}{" "}
                        applied & watched by Checker Bee,{" "}
                        <span className="text-emerald-400">
                          {analytics.hiveReplied} employer replies
                        </span>
                        ).
                      </>
                    )}
                  </p>
                  <p>
                    - <span className="text-text">Portfolio Traffic:</span>{" "}
                    <span className="text-accent">{data.totalViews}</span> total
                    page views recorded,{" "}
                    <span className="text-text">{data.messages.length}</span>{" "}
                    inbound contact inquiries, and{" "}
                    <span className="text-text">{data.activity.length}</span>{" "}
                    logged interactions.
                  </p>
                </div>
              </div>

              {/* 8-Card Unified KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">OUTSEARCH LEADS</span>
                    <Radar size={16} className="text-accent" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.totalLeads}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    {analytics.noWebsiteCount} businesses with zero website
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">PRIORITY ALERTS</span>
                    <AlertTriangle size={16} className="text-red-400" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.criticalAlerts + analytics.highAlerts}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    {analytics.criticalAlerts} Critical · {analytics.highAlerts}{" "}
                    High urgency
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">
                      HIVE ROLES SCOUTED
                    </span>
                    <Briefcase size={16} className="text-accent" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.totalHiveJobs}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    {analytics.hiveVerified} verified ·{" "}
                    {analytics.hiveScamsBlocked} scams blocked
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">HIVE APPLICATIONS</span>
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.hiveApplied}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    {analytics.hiveReplied} employer replies ·{" "}
                    {analytics.avgLegitimacy}% avg fit
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">OUTREACH PIPELINE</span>
                    <Clock size={16} className="text-accent" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.contactedLeads}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    Waiting reply · {analytics.dueFollowUps} due for 7-day bump
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">CONVERSIONS / WON</span>
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {analytics.wonOrReplied}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    Outsearch replies & closed deals
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">TOTAL VISITORS</span>
                    <Users size={16} className="text-accent" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {data.totalViews}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    {data.visitors.length} recent sessions logged
                  </p>
                </div>

                <div className="rounded-2xl bg-surface border border-line p-5">
                  <div className="flex items-center justify-between text-muted mb-2">
                    <span className="font-mono text-xs">INBOX MESSAGES</span>
                    <Mail size={16} className="text-accent" />
                  </div>
                  <p className="font-display text-3xl text-text">
                    {data.messages.length}
                  </p>
                  <p className="font-mono text-[11px] text-faint mt-1">
                    Direct portfolio form leads
                  </p>
                </div>
              </div>

              {/* ANALYTICS GRAPHS ROW */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Graph 1: 7-Day Portfolio Traffic & Activity Chart */}
                <div className="rounded-2xl border border-line bg-surface p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                        7-Day Telemetry
                      </span>
                      <h3 className="font-display text-lg text-text">
                        Visitor & Event Activity
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-accent" />
                        Visitors
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-text/60" />
                        Events
                      </span>
                    </div>
                  </div>

                  <div className="h-44 flex items-end justify-between gap-2 pt-4 border-b border-line pb-2">
                    {analytics.days.map((d) => {
                      const vHeight = Math.max(
                        6,
                        Math.round((d.visitors / analytics.maxDayVal) * 100),
                      );
                      const aHeight = Math.max(
                        6,
                        Math.round((d.activity / analytics.maxDayVal) * 100),
                      );
                      return (
                        <div
                          key={d.key}
                          className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                        >
                          <div className="w-full flex items-end justify-center gap-1 h-32">
                            <div
                              title={`${d.label}: ${d.visitors} visitors`}
                              style={{ height: `${vHeight}%` }}
                              className="w-2.5 sm:w-3 rounded-t bg-accent transition-all duration-500"
                            />
                            <div
                              title={`${d.label}: ${d.activity} events`}
                              style={{ height: `${aHeight}%` }}
                              className="w-2.5 sm:w-3 rounded-t bg-text/40 transition-all duration-500"
                            />
                          </div>
                          <span className="font-mono text-[10px] text-faint">
                            {d.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Graph 2: Outsearch Funnel */}
                <div className="rounded-2xl border border-line bg-surface p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                        Outsearch Funnel
                      </span>
                      <h3 className="font-display text-lg text-text">
                        Lead Stage Distribution
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-muted">
                      {analytics.totalLeads} total
                    </span>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    {analytics.pipelineStages.map((stage) => {
                      const pct = Math.round(
                        (stage.count / analytics.maxStageCount) * 100,
                      );
                      return (
                        <div key={stage.label} className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="text-muted">{stage.label}</span>
                            <span className="text-text font-medium">
                              {stage.count}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-bg overflow-hidden border border-line/60">
                            <div
                              style={{
                                width: `${stage.count > 0 ? Math.max(8, pct) : 0}%`,
                              }}
                              className={`h-full rounded-full ${stage.color} transition-all duration-500`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
                    <span>
                      No Website:{" "}
                      <strong className="text-red-400">
                        {analytics.noWebsiteCount}
                      </strong>
                    </span>
                    <span>
                      Redesign:{" "}
                      <strong className="text-accent">
                        {Math.max(
                          0,
                          analytics.totalLeads - analytics.noWebsiteCount,
                        )}
                      </strong>
                    </span>
                    <span>
                      Due:{" "}
                      <strong className="text-amber-300">
                        {analytics.dueFollowUps}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Graph 3: The Hive Job Hunt Funnel */}
                <div className="rounded-2xl border border-line bg-surface p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                        The Hive Swarm
                      </span>
                      <h3 className="font-display text-lg text-text">
                        Job Hunt Pipeline
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-muted">
                      {analytics.totalHiveJobs} jobs
                    </span>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    {analytics.hiveStages.map((stage) => {
                      const pct = Math.round(
                        (stage.count / analytics.maxHiveStageCount) * 100,
                      );
                      return (
                        <div key={stage.label} className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="text-muted">{stage.label}</span>
                            <span className="text-text font-medium">
                              {stage.count}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-bg overflow-hidden border border-line/60">
                            <div
                              style={{
                                width: `${stage.count > 0 ? Math.max(8, pct) : 0}%`,
                              }}
                              className={`h-full rounded-full ${stage.color} transition-all duration-500`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
                    <span>
                      Avg Fit:{" "}
                      <strong className="text-accent">
                        {analytics.avgLegitimacy}%
                      </strong>
                    </span>
                    <span>
                      Scams Blocked:{" "}
                      <strong className="text-red-400">
                        {analytics.hiveScamsBlocked}
                      </strong>
                    </span>
                    <span>
                      Replies:{" "}
                      <strong className="text-emerald-400">
                        {analytics.hiveReplied}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MESSAGES SECTION */}
          {(tab === "overview" || tab === "messages") && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg text-text">
                  Visitor Messages
                </h2>
                {replyNotice && (
                  <span className="font-mono text-xs text-accent">
                    ✓ {replyNotice}
                  </span>
                )}
              </div>

              {data.messages.length === 0 ? (
                <p className="rounded-2xl bg-surface border border-line p-6 text-sm text-muted">
                  No messages recorded yet. Messages sent via your Contact form
                  will appear here automatically.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-surface border border-line p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-text text-sm">
                            {m.name}
                          </span>
                          <span className="font-mono text-xs text-accent">
                            {m.email}
                          </span>
                          {m.replied && (
                            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                              REPLIED
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-faint">
                            · {m.location} · {formatTime(m.time)}
                          </span>
                        </div>
                        <p className="text-sm text-muted whitespace-pre-wrap leading-relaxed">
                          {m.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openReplyModal(m)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-text text-bg px-3.5 py-2 font-mono text-xs font-medium hover:bg-accent transition-colors"
                        >
                          <Reply size={13} />
                          Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          title="Delete message"
                          className="p-2 rounded-xl text-faint hover:text-red-400 hover:bg-bg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* CLIENT REPLY MODAL */}
          {replyTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <form
                onSubmit={handleSendReply}
                className="w-full max-w-xl rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-4 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                      Replying via pysnc15@gmail.com
                    </span>
                    <h3 className="font-display text-xl text-text">
                      Reply to {replyTarget.name}
                    </h3>
                    <p className="font-mono text-xs text-muted">
                      To: {replyTarget.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTarget(null)}
                    className="font-mono text-xs text-muted hover:text-text"
                  >
                    ✕ Close
                  </button>
                </div>

                <div className="rounded-xl border border-line bg-bg/80 p-3.5 font-mono text-xs text-muted max-h-28 overflow-y-auto">
                  <span className="text-[10px] uppercase text-faint block mb-1">
                    Client wrote:
                  </span>
                  {replyTarget.message}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block font-mono text-[11px] text-muted mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg px-3.5 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-mono text-[11px] text-muted">
                        Your Reply
                      </label>
                      <button
                        type="button"
                        disabled={draftingReply}
                        onClick={handleAiDraftReply}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-accent hover:underline disabled:opacity-50"
                      >
                        <Sparkles size={12} />
                        {draftingReply ? "Drafting..." : "AI Draft Reply"}
                      </button>
                    </div>
                    <textarea
                      rows={6}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg p-3.5 font-mono text-xs leading-relaxed text-text focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReplyTarget(null)}
                    className="rounded-xl border border-line bg-bg px-4 py-2 font-mono text-xs text-muted hover:text-text"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendingReply || !replyBody.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-text text-bg px-5 py-2 font-mono text-xs font-medium hover:bg-accent disabled:opacity-50"
                  >
                    <Send size={13} />
                    {sendingReply ? "Sending..." : "Send Reply via Gmail"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VISITORS & ACTIVITY LOGS */}
          {(tab === "overview" || tab === "visitors" || tab === "activity") && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(tab === "overview" || tab === "visitors") && (
                <section className="space-y-3">
                  <h2 className="font-display text-lg text-text">
                    Recent Visitors
                  </h2>
                  <div className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
                    {data.visitors.length === 0 ? (
                      <p className="p-6 text-sm text-muted">
                        No visitor logs yet.
                      </p>
                    ) : (
                      data.visitors.slice(0, 25).map((v) => (
                        <div
                          key={v.id}
                          className="p-4 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {v.device === "Mobile" ? (
                              <Smartphone
                                size={14}
                                className="text-accent shrink-0"
                              />
                            ) : (
                              <Monitor
                                size={14}
                                className="text-accent shrink-0"
                              />
                            )}
                            <div className="truncate">
                              <p className="text-text font-medium truncate">
                                {v.location}
                              </p>
                              <p className="font-mono text-[11px] text-faint truncate">
                                Ref: {v.referrer}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-muted shrink-0">
                            {formatTime(v.time)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}

              {(tab === "overview" || tab === "activity") && (
                <section className="space-y-3">
                  <h2 className="font-display text-lg text-text">
                    Live Portfolio Activity
                  </h2>
                  <div className="rounded-2xl bg-surface border border-line divide-y divide-line overflow-hidden">
                    {data.activity.length === 0 ? (
                      <p className="p-6 text-sm text-muted">
                        No activity events yet.
                      </p>
                    ) : (
                      data.activity.slice(0, 30).map((a) => (
                        <div
                          key={a.id}
                          className="p-4 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Globe size={14} className="text-accent shrink-0" />
                            <span className="text-text truncate">
                              {a.label}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-faint shrink-0">
                            {formatTime(a.time)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
