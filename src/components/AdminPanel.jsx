import { useEffect, useState } from "react";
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
} from "lucide-react";
import OutsearchTab from "./OutsearchTab";

const TOKEN_KEY = "daryl_admin_token";

export default function AdminPanel({ onExit }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || "",
  );
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState("overview");
  const [loadingData, setLoadingData] = useState(false);
  const [data, setData] = useState({
    connected: true,
    totalViews: 0,
    visitors: [],
    messages: [],
    activity: [],
  });

  const fetchDashboard = async (activeToken = token) => {
    if (!activeToken) return;
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin", {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken("");
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      // Keep current state on transient network error
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboard(token);
    }
  }, [token]);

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
            outreach campaigns.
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

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "outsearch", label: "Outsearch", accent: true },
    { id: "messages", label: `Messages (${data.messages.length})` },
    { id: "visitors", label: `Visitors (${data.visitors.length})` },
    { id: "activity", label: `Activity (${data.activity.length})` },
  ];

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Portfolio-Style Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-md border-b border-line">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Portfolio Brand Handle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 font-mono text-sm text-text hover:text-accent transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span>daryl.ocao</span>
              <span className="text-faint">/</span>
              <span className="text-xs text-accent">admin</span>
            </button>
          </div>

          {/* Center: Portfolio-Style Pill Nav */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-surface/90 border border-line p-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-1.5 rounded-full transition-colors ${
                  tab === item.id
                    ? "bg-text text-bg font-medium"
                    : item.accent
                      ? "text-accent hover:bg-bg/60"
                      : "text-muted hover:text-text"
                }`}
              >
                {item.id === "outsearch" && <Radar size={12} />}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-full border border-line text-muted hover:text-text hover:border-accent transition-colors"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline">Portfolio</span>
            </button>
            <button
              type="button"
              onClick={() => fetchDashboard()}
              disabled={loadingData}
              title="Refresh data"
              className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-full bg-surface border border-line text-text hover:border-accent transition-colors"
            >
              <RefreshCw
                size={13}
                className={loadingData ? "animate-spin text-accent" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Lock dashboard"
              className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-full border border-line text-muted hover:text-red-400 hover:border-red-400/50 transition-colors"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Nav */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto px-6 py-2.5 border-t border-line/60">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-1.5 rounded-full transition-colors ${
                tab === item.id
                  ? "bg-text text-bg font-medium"
                  : "bg-surface text-muted border border-line hover:text-text"
              }`}
            >
              {item.id === "outsearch" && <Radar size={12} />}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {!data.connected && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 font-mono">
            Storage not connected yet: In Vercel → Storage → Connect Free
            Upstash Redis database so visitor, message & Outsearch logs persist
            across sessions.
          </div>
        )}

        {/* Render Outsearch Tab */}
        {tab === "outsearch" ? (
          <OutsearchTab token={token} />
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  Captured from contact forms
                </p>
              </div>

              <div className="rounded-2xl bg-surface border border-line p-5">
                <div className="flex items-center justify-between text-muted mb-2">
                  <span className="font-mono text-xs">ACTIVITY EVENTS</span>
                  <Activity size={16} className="text-accent" />
                </div>
                <p className="font-display text-3xl text-text">
                  {data.activity.length}
                </p>
                <p className="font-mono text-[11px] text-faint mt-1">
                  Clicks, bot chats & visits
                </p>
              </div>
            </div>

            {(tab === "overview" || tab === "messages") && (
              <section className="space-y-3">
                <h2 className="font-display text-lg text-text">
                  Visitor Messages
                </h2>
                {data.messages.length === 0 ? (
                  <p className="rounded-2xl bg-surface border border-line p-6 text-sm text-muted">
                    No messages recorded yet. Messages sent via your Contact
                    form will appear here automatically.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl bg-surface border border-line p-5 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-text text-sm">
                              {m.name}
                            </span>
                            <span className="font-mono text-xs text-accent">
                              {m.email}
                            </span>
                            <span className="font-mono text-[11px] text-faint">
                              · {m.location} · {formatTime(m.time)}
                            </span>
                          </div>
                          <p className="text-sm text-muted whitespace-pre-wrap leading-relaxed">
                            {m.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          title="Delete message"
                          className="p-2 rounded-lg text-faint hover:text-red-400 hover:bg-bg transition-colors shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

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
          </>
        )}
      </main>
    </div>
  );
}
