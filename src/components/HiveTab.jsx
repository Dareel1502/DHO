import { useEffect, useState } from "react";
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  PenTool,
  Radar,
  BellRing,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Loader2,
  Trash2,
  CheckCircle2,
  Calendar,
  BookOpen,
  PlusCircle,
} from "lucide-react";

function BeeBotAvatar({ role, active, label, task }) {
  const roleBadge = {
    librarian: "BOOK ARCHIVE",
    judger: "SCAM SHIELD",
    writer: "PITCH STUDIO",
    checker: "INBOX RADAR",
    reporter: "ALERT DISPATCH",
  }[role];

  return (
    <div
      className={`relative rounded-2xl border p-3.5 transition-all duration-300 ${
        active
          ? "border-accent bg-accent/10 shadow-lg shadow-accent/10"
          : "border-line bg-bg/80"
      }`}
    >
      <style>{`
        @keyframes beeWingLeft {
          0%, 100% { transform: rotate(-18deg); }
          50% { transform: rotate(-42deg); }
        }
        @keyframes beeWingRight {
          0%, 100% { transform: rotate(18deg); }
          50% { transform: rotate(42deg); }
        }
        @keyframes beeHover {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      <div className="flex items-center gap-3">
        {/* Animated Robotic Bee SVG matching PortfolioBot aesthetic */}
        <div
          style={{
            animation: active ? "beeHover 0.7s ease-in-out infinite" : "none",
          }}
          className="relative w-12 h-12 shrink-0 flex items-center justify-center"
        >
          <svg viewBox="0 0 72 64" className="w-12 h-12 overflow-visible">
            {/* Hover Shadow */}
            <ellipse
              cx="36"
              cy="60"
              rx={active ? "8" : "13"}
              ry="2.5"
              className="fill-black/30 transition-all"
            />

            {/* Left Mechanical Wing anchored cleanly to shoulder (19, 25) */}
            <g
              style={{
                transformOrigin: "19px 25px",
                animation: active
                  ? "beeWingLeft 0.16s ease-in-out infinite"
                  : "beeWingLeft 2.4s ease-in-out infinite",
              }}
            >
              <ellipse
                cx="10"
                cy="21"
                rx="10"
                ry="5.5"
                className="fill-accent/25 stroke-accent"
                strokeWidth="1.5"
              />
              <line
                x1="18"
                y1="24"
                x2="4"
                y2="20"
                className="stroke-accent/70"
                strokeWidth="1"
              />
            </g>

            {/* Right Mechanical Wing anchored cleanly to shoulder (53, 25) */}
            <g
              style={{
                transformOrigin: "53px 25px",
                animation: active
                  ? "beeWingRight 0.16s ease-in-out infinite"
                  : "beeWingRight 2.4s ease-in-out infinite",
              }}
            >
              <ellipse
                cx="62"
                cy="21"
                rx="10"
                ry="5.5"
                className="fill-accent/25 stroke-accent"
                strokeWidth="1.5"
              />
              <line
                x1="54"
                y1="24"
                x2="68"
                y2="20"
                className="stroke-accent/70"
                strokeWidth="1"
              />
            </g>

            {/* Twin Bee Antennae */}
            <path
              d="M 28 14 Q 24 6 20 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-text"
            />
            <path
              d="M 44 14 Q 48 6 52 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-text"
            />
            <circle cx="20" cy="6" r="2.5" className="fill-accent" />
            <circle cx="52" cy="6" r="2.5" className="fill-accent" />

            {/* Robot Bee Chassis */}
            <rect
              x="18"
              y="13"
              width="36"
              height="35"
              rx="14"
              className="fill-text stroke-line"
              strokeWidth="2"
            />

            {/* Bee Stripes on Lower Abdomen */}
            <rect
              x="20"
              y="36"
              width="32"
              height="3.5"
              className="fill-accent"
            />
            <rect x="22" y="42" width="28" height="3" className="fill-accent" />

            {/* Stinger */}
            <polygon points="33,48 39,48 36,54" className="fill-accent" />

            {/* Dark Visor */}
            <rect
              x="23"
              y="18"
              width="26"
              height="14"
              rx="6"
              className="fill-bg"
            />

            {/* Glowing Eyes */}
            <circle
              cx="30.5"
              cy="25"
              r={active ? "3" : "2.4"}
              className="fill-accent"
            />
            <circle
              cx="41.5"
              cy="25"
              r={active ? "3" : "2.4"}
              className="fill-accent"
            />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <p className="font-display text-sm text-text truncate">{label}</p>
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                active ? "bg-accent animate-ping" : "bg-faint"
              }`}
            />
          </div>
          <p className="font-mono text-[9px] uppercase tracking-wider text-accent">
            {roleBadge}
          </p>
          <p className="font-mono text-[11px] text-muted truncate mt-0.5">
            {task}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HiveTab({ token }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search / Scout State
  const [keyword, setKeyword] = useState("GoHighLevel");
  const [maxDaysOld, setMaxDaysOld] = useState(14);
  const [scouting, setScouting] = useState(false);
  const [activeBee, setActiveBee] = useState(null); // librarian | judger | writer | checker | reporter
  const [statusBanner, setStatusBanner] = useState("");

  // Selected Job for Writer Bee Studio
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [writing, setWriting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Manual Import (for OLJ / Upwork posts)
  const [showManualImport, setShowManualImport] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualCompany, setManualCompany] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [manualDesc, setManualDesc] = useState("");

  // Reply Checker Modal / Quick Log
  const [checkingReplies, setCheckingReplies] = useState(false);
  const [replyCompanyInput, setReplyCompanyInput] = useState("");
  const [replySnippetInput, setReplySnippetInput] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hive", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (res.ok) {
        const list = json.jobs || [];
        setJobs(list);
        if (!selectedJobId && list.length > 0) {
          setSelectedJobId(list[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [token]);

  const handleLaunchScout = async (e) => {
    e.preventDefault();
    if (!keyword.trim() || scouting) return;
    setScouting(true);
    setActiveBee("librarian");
    setStatusBanner(
      `Librarian Bee is scanning 5 remote job archives for "${keyword}"...`,
    );

    const judgeTimer = setTimeout(() => {
      setActiveBee("judger");
      setStatusBanner(
        "Judger Bee is auditing results for scam red flags & skill match...",
      );
    }, 2200);

    try {
      const res = await fetch("/api/hive/scout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ keyword, maxDaysOld }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Scout failed");

      setStatusBanner(
        `Scout complete: scanned ${json.scanned} posts, added ${json.added} new jobs to The Hive.`,
      );
      await fetchJobs();
    } catch (err) {
      setStatusBanner(`Error: ${err.message}`);
    } finally {
      clearTimeout(judgeTimer);
      setScouting(false);
      setActiveBee(null);
    }
  };

  const handleManualImport = async (e) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualDesc.trim() || scouting) return;
    setScouting(true);
    setActiveBee("judger");
    setStatusBanner(
      "Judger Bee is auditing your OnlineJobs.ph / manual post...",
    );

    try {
      const res = await fetch("/api/hive/scout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          manualJob: {
            title: manualTitle,
            company: manualCompany || "OnlineJobs.ph Employer",
            source: "OnlineJobs.ph",
            url: manualUrl || "https://www.onlinejobs.ph",
            description: manualDesc,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");

      setManualTitle("");
      setManualCompany("");
      setManualUrl("");
      setManualDesc("");
      setShowManualImport(false);
      setStatusBanner("Manual job audited and added to The Hive!");
      await fetchJobs();
    } catch (err) {
      setStatusBanner(`Error: ${err.message}`);
    } finally {
      setScouting(false);
      setActiveBee(null);
    }
  };

  const handleDraftPitch = async (job) => {
    if (!job || writing) return;
    setSelectedJobId(job.id);
    setWriting(true);
    setActiveBee("writer");
    setStatusBanner(
      `Writer Bee is composing a tailored, human application pitch for ${job.company}...`,
    );

    try {
      const res = await fetch("/api/hive/write", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: job.id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Draft failed");

      setJobs((prev) =>
        prev.map((j) =>
          j.id === job.id
            ? {
                ...j,
                application_pitch: json.pitch,
                key_requirements: json.requirements,
                status: j.status === "scouted" ? "drafted" : j.status,
              }
            : j,
        ),
      );
      setStatusBanner(
        `Writer Bee finished your pitch for ${job.title}. Review it below before clicking Open & Apply.`,
      );
    } catch (err) {
      setStatusBanner(`Error: ${err.message}`);
    } finally {
      setWriting(false);
      setActiveBee(null);
    }
  };

  const handleMarkApplied = async (job) => {
    await fetch("/api/hive", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: job.id,
        status: "applied",
        application_pitch: job.application_pitch,
      }),
    });
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id
          ? { ...j, status: "applied", applied_at: new Date().toISOString() }
          : j,
      ),
    );
    setStatusBanner(
      `Marked "${job.title}" as Applied! Checker Bee is now watching for replies.`,
    );
  };

  const handleLogOrCheckReply = async (e) => {
    e.preventDefault();
    if (checkingReplies) return;
    setCheckingReplies(true);
    setActiveBee("checker");

    try {
      const res = await fetch("/api/hive/check-replies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderEmail: replyCompanyInput,
          subject: replyCompanyInput,
          snippet: replySnippetInput,
        }),
      });
      const json = await res.json();
      if (json.matched) {
        setActiveBee("reporter");
        setReplyCompanyInput("");
        setReplySnippetInput("");
        await fetchJobs();
      }
      setStatusBanner(json.message);
    } finally {
      setTimeout(() => setActiveBee(null), 1500);
      setCheckingReplies(false);
    }
  };

  const handleDeleteJob = async (id) => {
    await fetch("/api/hive", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id }),
    });
    setJobs((prev) => prev.filter((j) => j.id !== id));
    if (selectedJobId === id) setSelectedJobId(null);
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
  const appliedCount = jobs.filter((j) =>
    ["applied", "replied", "interview"].includes(j.status),
  ).length;
  const repliedCount = jobs.filter((j) => j.status === "replied").length;

  return (
    <div className="space-y-6">
      {/* HEADER & 5 ANIMATED BEEBOT SWARM */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              Autonomous Job Swarm · 5 Active BeeBots
            </span>
            <h1 className="font-display text-2xl text-text mt-0.5">
              The Hive — Job Hunt & Application Engine
            </h1>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="rounded-xl border border-line bg-bg px-3 py-1.5 text-muted">
              Scouted: <strong className="text-text">{jobs.length}</strong>
            </span>
            <span className="rounded-xl border border-line bg-bg px-3 py-1.5 text-muted">
              Applied: <strong className="text-accent">{appliedCount}</strong>
            </span>
            <span className="rounded-xl border border-line bg-bg px-3 py-1.5 text-muted">
              Replies:{" "}
              <strong className="text-emerald-400">{repliedCount}</strong>
            </span>
          </div>
        </div>

        {/* 5 BeeBot Workers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          <BeeBotAvatar
            role="librarian"
            active={activeBee === "librarian"}
            label="Librarian Bee"
            task={
              activeBee === "librarian"
                ? "Scanning 5 job feeds..."
                : "5 remote archives ready"
            }
          />
          <BeeBotAvatar
            role="judger"
            active={activeBee === "judger"}
            label="Judger Bee"
            task={
              activeBee === "judger"
                ? "Auditing scams & fit..."
                : "Scam & fit shield active"
            }
          />
          <BeeBotAvatar
            role="writer"
            active={activeBee === "writer"}
            label="Writer Bee"
            task={
              activeBee === "writer"
                ? "Drafting human pitch..."
                : "Zero-em-dash pitch studio"
            }
          />
          <BeeBotAvatar
            role="checker"
            active={activeBee === "checker"}
            label="Checker Bee"
            task={
              activeBee === "checker"
                ? "Checking replies..."
                : `Watching ${appliedCount} applied`
            }
          />
          <BeeBotAvatar
            role="reporter"
            active={activeBee === "reporter"}
            label="Reporter Bee"
            task={
              activeBee === "reporter"
                ? "Dispatching email alert!"
                : "Email digest standing by"
            }
          />
        </div>

        {/* Hardcoded Digital Library Search Bar + Date Window */}
        <form
          onSubmit={handleLaunchScout}
          className="rounded-xl border border-line bg-bg p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3"
        >
          <div className="flex items-center gap-2 text-accent font-mono text-xs shrink-0">
            <BookOpen size={15} />
            <span>LIBRARY QUERY:</span>
          </div>

          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. GoHighLevel, Funnel Builder, React, Automation, Virtual Assistant..."
            className="flex-1 rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
          />

          <div className="flex items-center gap-2 shrink-0">
            <Calendar size={14} className="text-muted" />
            <select
              value={maxDaysOld}
              onChange={(e) => setMaxDaysOld(Number(e.target.value))}
              className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
            >
              <option value={3}>Last 3 days</option>
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={scouting || !keyword.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-text text-bg px-4 py-2 font-mono text-xs font-medium hover:bg-accent transition-colors disabled:opacity-40"
          >
            {scouting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Search size={14} />
            )}
            Deploy Librarian & Judger
          </button>

          <button
            type="button"
            onClick={() => setShowManualImport((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-xs text-muted hover:text-accent hover:border-accent transition-colors"
          >
            <PlusCircle size={14} />
            Paste OLJ Job
          </button>
        </form>

        {/* Optional OLJ / Upwork Manual Job Import */}
        {showManualImport && (
          <form
            onSubmit={handleManualImport}
            className="rounded-xl border border-accent/40 bg-bg p-4 space-y-3"
          >
            <p className="font-mono text-xs text-accent">
              Paste any OnlineJobs.ph / Upwork listing — Judger & Writer Bees
              will audit and draft your pitch:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Job Title (e.g. GHL Specialist)"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
              <input
                type="text"
                placeholder="Company / Client Name"
                value={manualCompany}
                onChange={(e) => setManualCompany(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
              <input
                type="url"
                placeholder="Job URL (https://onlinejobs.ph/...)"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Paste the full job description here..."
              value={manualDesc}
              onChange={(e) => setManualDesc(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface p-3 font-mono text-xs text-text"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowManualImport(false)}
                className="rounded-xl border border-line px-3 py-1.5 font-mono text-xs text-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={scouting}
                className="rounded-xl bg-accent text-bg px-4 py-1.5 font-mono text-xs font-medium"
              >
                Audit & Add Job
              </button>
            </div>
          </form>
        )}

        {statusBanner && (
          <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2.5 font-mono text-xs text-accent">
            ▸ {statusBanner}
          </div>
        )}
      </section>

      {/* MAIN SPLIT WORKSPACE: LEFT = JUDGED JOB FEED, RIGHT = WRITER STUDIO & CHECKER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (7 cols): Judged Job Feed */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-text">
              Scouted & Judged Opportunities
            </h2>
            <span className="font-mono text-[11px] text-faint">
              Sources: Remotive · RemoteOK · Jobicy · WWR · Working Nomads
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center font-mono text-xs text-muted">
              Loading Hive archive...
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center space-y-2">
              <p className="font-display text-base text-text">
                The Hive library is empty
              </p>
              <p className="font-mono text-xs text-muted">
                Enter a role like "GoHighLevel" or "Automation" above and click
                Deploy Librarian & Judger.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => {
                const isSelected = job.id === selectedJobId;
                const isScam = job.verdict === "SCAM";
                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`cursor-pointer rounded-2xl border p-5 transition-all space-y-3 ${
                      isSelected
                        ? "border-accent bg-surface shadow-md"
                        : "border-line bg-surface/70 hover:border-accent/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[10px] text-accent">
                            {job.source}
                          </span>
                          {isScam ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-red-500/40 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] text-red-400">
                              <ShieldAlert size={11} /> SCAM / SKIP (
                              {job.legitimacy_score}%)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                              <ShieldCheck size={11} /> {job.verdict} (
                              {job.legitimacy_score}%)
                            </span>
                          )}
                          <span className="rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[10px] uppercase text-muted">
                            {job.status}
                          </span>
                        </div>

                        <h3 className="font-display text-base text-text">
                          {job.title}
                        </h3>
                        <p className="font-mono text-xs text-muted">
                          {job.company} · {job.location} · {job.salary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteJob(job.id);
                        }}
                        className="p-1.5 rounded-lg text-faint hover:text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Judger Bee Verdict Note */}
                    <p className="rounded-xl border border-line bg-bg/90 px-3 py-2 font-mono text-[11px] text-muted">
                      <strong className="text-text">Judger Bee:</strong>{" "}
                      {job.judge_notes}
                    </p>

                    {job.reply_snippet && (
                      <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] text-emerald-300">
                        <strong>Reporter Alert:</strong> {job.reply_snippet}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDraftPitch(job);
                        }}
                        disabled={writing}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-text text-bg px-3.5 py-1.5 font-mono text-xs font-medium hover:bg-accent transition-colors"
                      >
                        <PenTool size={12} />
                        {job.application_pitch
                          ? "Regenerate Pitch"
                          : "Writer Bee: Draft Pitch"}
                      </button>

                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                      >
                        View Post
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN (5 cols): Writer Bee Review Studio + Checker/Reporter Box */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Writer Bee Studio */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                  Writer Bee · Review Before Applying
                </span>
                <h3 className="font-display text-lg text-text">
                  Application Kit
                </h3>
              </div>
              {selectedJob && (
                <button
                  type="button"
                  onClick={() => handleDraftPitch(selectedJob)}
                  disabled={writing}
                  className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                >
                  <Sparkles size={12} />
                  {writing ? "Writing..." : "AI Tailor"}
                </button>
              )}
            </div>

            {!selectedJob ? (
              <p className="font-mono text-xs text-muted">
                Select any job on the left to review its requirements and
                generate a human pitch.
              </p>
            ) : (
              <>
                <div className="rounded-xl border border-line bg-bg p-3 space-y-1">
                  <p className="font-display text-sm text-text">
                    {selectedJob.title}
                  </p>
                  <p className="font-mono text-[11px] text-muted">
                    {selectedJob.company} · {selectedJob.source}
                  </p>
                </div>

                {/* Scanned Application Requirements */}
                {Array.isArray(selectedJob.key_requirements) &&
                  selectedJob.key_requirements.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase text-faint">
                        Portal Checklist Detected:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedJob.key_requirements.map((req, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-line bg-bg px-2.5 py-1 font-mono text-[11px] text-text"
                          >
                            ✓ {req}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Editable Pitch (Zero Em Dashes) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[11px] text-muted">
                      Your Application Message (Editable)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          selectedJob.application_pitch || "",
                        );
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      disabled={!selectedJob.application_pitch}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-accent hover:underline disabled:opacity-40"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? "Copied!" : "Copy Pitch"}
                    </button>
                  </div>

                  <textarea
                    rows={9}
                    value={selectedJob.application_pitch || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setJobs((prev) =>
                        prev.map((j) =>
                          j.id === selectedJob.id
                            ? { ...j, application_pitch: val }
                            : j,
                        ),
                      );
                    }}
                    placeholder="Click 'AI Tailor' to generate a humanized application message for this role..."
                    className="w-full rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-text focus:border-accent focus:outline-none"
                  />
                </div>

                {/* Redirect to Platform + Mark Applied */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={selectedJob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (selectedJob.application_pitch) {
                        navigator.clipboard.writeText(
                          selectedJob.application_pitch,
                        );
                      }
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-text text-bg px-4 py-2.5 font-mono text-xs font-medium hover:bg-accent transition-colors"
                  >
                    Open & Apply
                    <ExternalLink size={13} />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleMarkApplied(selectedJob)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 px-4 py-2.5 font-mono text-xs hover:bg-emerald-500/20 transition-colors"
                  >
                    <CheckCircle2 size={13} />
                    Mark Applied
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Checker & Reporter Bee Reply Monitor */}
          <form
            onSubmit={handleLogOrCheckReply}
            className="rounded-2xl border border-line bg-surface p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                  Checker & Reporter Bees
                </span>
                <h3 className="font-display text-base text-text">
                  Application Reply Monitor
                </h3>
              </div>
              <Radar size={16} className="text-accent" />
            </div>

            <p className="font-mono text-[11px] text-muted leading-relaxed">
              Log an employer reply or run a check — Reporter Bee will update
              the status and email a full summary to{" "}
              <span className="text-text">darylhans22@gmail.com</span>.
            </p>

            <input
              type="text"
              placeholder="Company or role name that replied (optional)"
              value={replyCompanyInput}
              onChange={(e) => setReplyCompanyInput(e.target.value)}
              className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
            />

            <input
              type="text"
              placeholder="Reply summary / interview link (optional)"
              value={replySnippetInput}
              onChange={(e) => setReplySnippetInput(e.target.value)}
              className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
            />

            <button
              type="submit"
              disabled={checkingReplies}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-accent/40 bg-bg px-4 py-2 font-mono text-xs text-accent hover:bg-accent hover:text-bg transition-colors"
            >
              {checkingReplies ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <BellRing size={13} />
              )}
              Run Checker & Dispatch Reporter Alert
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
