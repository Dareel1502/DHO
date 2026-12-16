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
  RotateCcw,
  CheckCircle2,
  Calendar,
  BookOpen,
  PlusCircle,
  MapPin,
  Building2,
} from "lucide-react";

const HIVE_STAGES = [
  { id: "all", label: "All Jobs" },
  { id: "verified", label: "Verified" },
  { id: "drafted", label: "Drafted" },
  { id: "applied", label: "Applied" },
  { id: "replied", label: "Replied" },
  { id: "scam", label: "Scam / Skip" },
  { id: "trash", label: "Recently Deleted" },
];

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
        <div
          style={{
            animation: active ? "beeHover 0.7s ease-in-out infinite" : "none",
          }}
          className="relative w-12 h-12 shrink-0 flex items-center justify-center"
        >
          <svg viewBox="0 0 72 64" className="w-12 h-12 overflow-visible">
            <ellipse
              cx="36"
              cy="60"
              rx={active ? "8" : "13"}
              ry="2.5"
              className="fill-black/30 transition-all"
            />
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
            <rect
              x="18"
              y="13"
              width="36"
              height="35"
              rx="14"
              className="fill-text stroke-line"
              strokeWidth="2"
            />
            <rect
              x="20"
              y="36"
              width="32"
              height="3.5"
              className="fill-accent"
            />
            <rect x="22" y="42" width="28" height="3" className="fill-accent" />
            <polygon points="33,48 39,48 36,54" className="fill-accent" />
            <rect
              x="23"
              y="18"
              width="26"
              height="14"
              rx="6"
              className="fill-bg"
            />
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

export default function HiveTab({ token, onBusyChange, onJobsChange }) {
  const [jobs, setJobs] = useState([]);
  const [trashedJobs, setTrashedJobs] = useState([]);
  const [stageFilter, setStageFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Universal Search / Scout State (Any Role + Remote / Onsite / Hybrid)
  const [keyword, setKeyword] = useState("");
  const [workMode, setWorkMode] = useState("all"); // all | remote | onsite | hybrid
  const [locationFilter, setLocationFilter] = useState("");
  const [maxDaysOld, setMaxDaysOld] = useState(14);
  const [scouting, setScouting] = useState(false);
  const [activeBee, setActiveBee] = useState(null);
  const [statusBanner, setStatusBanner] = useState("");

  // Selected Job for Writer Bee Studio
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [writing, setWriting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Manual Import (OLJ / JobStreet / Indeed / LinkedIn / Upwork)
  const [showManualImport, setShowManualImport] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualCompany, setManualCompany] = useState("");
  const [manualSource, setManualSource] = useState("OnlineJobs.ph");
  const [manualWorkMode, setManualWorkMode] = useState("remote");
  const [manualLocation, setManualLocation] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [manualDesc, setManualDesc] = useState("");

  // Reply Checker
  const [checkingReplies, setCheckingReplies] = useState(false);
  const [replyCompanyInput, setReplyCompanyInput] = useState("");
  const [replySnippetInput, setReplySnippetInput] = useState("");

  // Notify AdminPanel whenever any BeeBot is running in the background
  useEffect(() => {
    onBusyChange?.(scouting || writing || checkingReplies);
  }, [scouting, writing, checkingReplies, onBusyChange]);

  // Keep AdminPanel's active Hive job count & Overview analytics in sync
  useEffect(() => {
    onJobsChange?.(jobs.filter((j) => !j.deleted_at && !j.deletedAt));
  }, [jobs, onJobsChange]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const [activeRes, trashRes] = await Promise.all([
        fetch("/api/hive", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/hive?trash=1", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const json = await activeRes.json();
      const trashJson = await trashRes.json();
      if (activeRes.ok) {
        const list = json.jobs || [];
        setJobs(list);
        if (!selectedJobId && list.length > 0) {
          setSelectedJobId(list[0].id);
        }
      }
      if (trashRes.ok) {
        setTrashedJobs(trashJson.jobs || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleLaunchScout = async (e) => {
    e.preventDefault();
    if (!keyword.trim() || scouting) return;
    setScouting(true);
    setActiveBee("librarian");
    setStatusBanner(
      `Librarian Bee is scanning 7 global & onsite job archives for "${keyword}" (${workMode.toUpperCase()})...`,
    );

    const judgeTimer = setTimeout(() => {
      setActiveBee("judger");
      setStatusBanner(
        "Judger Bee is verifying legitimacy & filtering scam posts...",
      );
    }, 2200);

    try {
      const res = await fetch("/api/hive/scout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          keyword,
          workMode,
          location: locationFilter,
          maxDaysOld,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Scout failed");

      setStatusBanner(
        `Scout complete: scanned ${json.scanned} listings across 7 job boards, added ${json.added} matching jobs to The Hive.`,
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
    setStatusBanner(`Judger Bee is auditing your ${manualSource} listing...`);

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
            company: manualCompany || "Direct Employer",
            source: manualSource,
            work_mode: manualWorkMode,
            location: manualLocation || "Specified in post",
            url: manualUrl || "https://www.onlinejobs.ph",
            description: manualDesc,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");

      setManualTitle("");
      setManualCompany("");
      setManualLocation("");
      setManualUrl("");
      setManualDesc("");
      setShowManualImport(false);
      setStatusBanner("Listing audited and added to The Hive!");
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
      `Writer Bee is composing a tailored application message for ${job.company}...`,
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
        `Writer Bee finished your application message for ${job.title}.`,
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
      `Marked "${job.title}" as Applied! Checker Bee is watching for replies.`,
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

  const handleDeleteJob = async (job, permanent = false) => {
    if (permanent) {
      setTrashedJobs((prev) => prev.filter((j) => j.id !== job.id));
    } else {
      const trashedItem = {
        ...job,
        deleted_at: new Date().toISOString(),
        deletedAt: new Date().toISOString(),
        daysRemaining: 60,
      };
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
      setTrashedJobs((prev) => [trashedItem, ...prev]);
      if (selectedJobId === job.id) setSelectedJobId(null);
    }

    const res = await fetch(
      `/api/hive?id=${encodeURIComponent(job.id)}${permanent ? "&permanent=1" : ""}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: job.id, permanent }),
      },
    );

    if (!res.ok) {
      await fetchJobs();
      setStatusBanner(
        "Could not delete job. Check Supabase deleted_at column.",
      );
      return;
    }

    setStatusBanner(
      permanent
        ? `Permanently deleted "${job.title}".`
        : `Moved "${job.title}" to Recently Deleted (auto-deletes in 60 days).`,
    );
  };

  const handleRestoreJob = async (job) => {
    const cleanJob = {
      ...job,
      deleted_at: null,
      deletedAt: null,
      daysRemaining: null,
    };

    setTrashedJobs((prev) => prev.filter((j) => j.id !== job.id));
    setJobs((prev) => [cleanJob, ...prev]);

    const res = await fetch("/api/hive", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: job.id, restore: true }),
    });

    if (!res.ok) {
      await fetchJobs();
      return;
    }

    setStatusBanner(`Restored "${job.title}" back to The Hive.`);
  };

  const isTrashView = stageFilter === "trash";

  const stageCounts = {
    all: jobs.length,
    verified: jobs.filter(
      (j) => j.verdict === "VERIFIED" && j.status !== "rejected_scam",
    ).length,
    drafted: jobs.filter((j) => j.status === "drafted").length,
    applied: jobs.filter((j) => ["applied", "interview"].includes(j.status))
      .length,
    replied: jobs.filter((j) => j.status === "replied").length,
    scam: jobs.filter(
      (j) => j.verdict === "SCAM" || j.status === "rejected_scam",
    ).length,
    trash: trashedJobs.length,
  };

  const displayedJobs = isTrashView
    ? trashedJobs
    : jobs.filter((job) => {
        if (stageFilter === "all") return true;
        if (stageFilter === "verified")
          return job.verdict === "VERIFIED" && job.status !== "rejected_scam";
        if (stageFilter === "drafted") return job.status === "drafted";
        if (stageFilter === "applied")
          return ["applied", "interview"].includes(job.status);
        if (stageFilter === "replied") return job.status === "replied";
        if (stageFilter === "scam")
          return job.verdict === "SCAM" || job.status === "rejected_scam";
        return true;
      });

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
  const appliedCount = jobs.filter((j) =>
    ["applied", "replied", "interview"].includes(j.status),
  ).length;
  const repliedCount = stageCounts.replied;

  return (
    <div className="space-y-6">
      {/* HEADER & 5 ANIMATED BEEBOT SWARM */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              Universal Job Swarm · Remote, Onsite & Hybrid
            </span>
            <h1 className="font-display text-2xl text-text mt-0.5">
              The Hive — All-Industry Job Search & Application Engine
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
                ? "Scanning 7 job archives..."
                : "7 global & onsite boards"
            }
          />
          <BeeBotAvatar
            role="judger"
            active={activeBee === "judger"}
            label="Judger Bee"
            task={
              activeBee === "judger"
                ? "Auditing legitimacy..."
                : "All-role scam shield"
            }
          />
          <BeeBotAvatar
            role="writer"
            active={activeBee === "writer"}
            label="Writer Bee"
            task={
              activeBee === "writer"
                ? "Drafting tailored pitch..."
                : "Role-adaptive pitch studio"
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

        {/* Universal Job Search Bar: Any Role + Work Mode (All / Remote / Onsite / Hybrid) + Location */}
        <form
          onSubmit={handleLaunchScout}
          className="rounded-xl border border-line bg-bg p-4 space-y-3"
        >
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="flex items-center gap-2 text-accent font-mono text-xs shrink-0">
              <BookOpen size={15} />
              <span>ANY ROLE:</span>
            </div>

            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search ANY job (e.g. Accountant, Nurse, Customer Support, Engineer, VA, Marketing, Developer)..."
              className="flex-1 rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
            />

            {/* Work Mode Selector: All / Remote / Onsite / Hybrid */}
            <div className="flex items-center gap-2 shrink-0">
              <Building2 size={14} className="text-muted" />
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
              >
                <option value="all">All Setups (Remote + Onsite)</option>
                <option value="remote">Remote Only</option>
                <option value="onsite">Onsite Only</option>
                <option value="hybrid">Hybrid Only</option>
              </select>
            </div>

            {/* Optional Location / Country Filter */}
            <div className="flex items-center gap-2 shrink-0">
              <MapPin size={14} className="text-muted" />
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Location (optional)"
                className="w-36 rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Calendar size={14} className="text-muted" />
              <select
                value={maxDaysOld}
                onChange={(e) => setMaxDaysOld(Number(e.target.value))}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
              >
                <option value={3}>3 days</option>
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line/60">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-faint">
              <span>Quick Board Links:</span>
              <a
                href={`https://www.onlinejobs.ph/jobseekers/jobsearch?jobkeyword=${encodeURIComponent(keyword || "remote")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                OnlineJobs.ph ↗
              </a>
              <span>·</span>
              <a
                href={`https://ph.jobstreet.com/${encodeURIComponent((keyword || "jobs").replace(/\s+/g, "-"))}-jobs`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                JobStreet PH ↗
              </a>
              <span>·</span>
              <a
                href={`https://ph.indeed.com/jobs?q=${encodeURIComponent(keyword || "")}&l=${encodeURIComponent(locationFilter || "Philippines")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Indeed ↗
              </a>
              <span>·</span>
              <a
                href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(keyword || "")}&location=${encodeURIComponent(locationFilter || "Philippines")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                LinkedIn ↗
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowManualImport((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-xs text-muted hover:text-accent hover:border-accent transition-colors"
              >
                <PlusCircle size={14} />
                Paste External Job
              </button>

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
                Search All Boards
              </button>
            </div>
          </div>
        </form>

        {/* Manual Job Import for OLJ / JobStreet / Indeed / LinkedIn / Upwork */}
        {showManualImport && (
          <form
            onSubmit={handleManualImport}
            className="rounded-xl border border-accent/40 bg-bg p-4 space-y-3"
          >
            <p className="font-mono text-xs text-accent">
              Paste any listing from OnlineJobs.ph, JobStreet, Indeed, LinkedIn,
              or Upwork:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Job Title"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={manualCompany}
                onChange={(e) => setManualCompany(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
              <select
                value={manualSource}
                onChange={(e) => setManualSource(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              >
                <option value="OnlineJobs.ph">OnlineJobs.ph</option>
                <option value="JobStreet">JobStreet</option>
                <option value="Indeed">Indeed</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Upwork">Upwork</option>
                <option value="Direct / Other">Direct / Other</option>
              </select>
              <select
                value={manualWorkMode}
                onChange={(e) => setManualWorkMode(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              >
                <option value="remote">Remote</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="City / Country (e.g. Manila, Taytay, USA, Worldwide)"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                className="rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-text"
              />
              <input
                type="url"
                placeholder="Listing URL (https://...)"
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
        <section className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {HIVE_STAGES.map((stage) => {
                const count = stageCounts[stage.id] ?? 0;
                const isActive = stageFilter === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setStageFilter(stage.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition ${
                      isActive
                        ? "bg-text text-bg border-text font-medium"
                        : stage.id === "trash"
                          ? "border-line bg-surface text-muted hover:text-red-400"
                          : "border-line bg-surface text-muted hover:text-text"
                    }`}
                  >
                    <span>{stage.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        isActive
                          ? "bg-bg/20 text-bg"
                          : count > 0
                            ? "bg-accent/15 text-accent"
                            : "bg-bg text-faint"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[10px] text-faint text-right">
              {isTrashView
                ? "Auto-purges after 60 days"
                : "Remotive · RemoteOK · Jobicy · Arbeitnow · Himalayas · The Muse · Working Nomads"}
            </span>
          </div>

          {isTrashView && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 font-mono text-xs text-amber-200">
              Deleted jobs stay here for 60 days so you can restore them anytime
              before permanent removal.
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center font-mono text-xs text-muted">
              Loading Hive archive...
            </div>
          ) : displayedJobs.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center space-y-2">
              <p className="font-display text-base text-text">
                {isTrashView
                  ? "Recently Deleted is empty"
                  : stageFilter === "all"
                    ? "The Hive library is empty"
                    : "No jobs in this sequence yet"}
              </p>
              <p className="font-mono text-xs text-muted">
                {isTrashView
                  ? "Jobs you remove will appear here for 60 days."
                  : stageFilter === "all"
                    ? "Enter any job title above, pick Remote, Onsite, or All, and click Search All Boards."
                    : "Switch stages above or scout/draft/apply to jobs to populate this sequence."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedJobs.map((job) => {
                const isSelected = !isTrashView && job.id === selectedJobId;
                const isScam = job.verdict === "SCAM";
                return (
                  <div
                    key={job.id}
                    onClick={() => !isTrashView && setSelectedJobId(job.id)}
                    className={`${!isTrashView ? "cursor-pointer" : ""} rounded-2xl border p-5 transition-all space-y-3 ${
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
                          {isTrashView && (
                            <span className="rounded-md border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-mono text-[10px] text-red-300">
                              {job.daysRemaining ?? 60} DAYS LEFT
                            </span>
                          )}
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

                      {isTrashView ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRestoreJob(job);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 hover:bg-emerald-500/20"
                          >
                            <RotateCcw size={12} />
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteJob(job, true);
                            }}
                            title="Delete Forever"
                            className="p-1.5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteJob(job, false);
                          }}
                          title="Move to Recently Deleted"
                          className="p-1.5 rounded-lg text-faint hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    <p className="rounded-xl border border-line bg-bg/90 px-3 py-2 font-mono text-[11px] text-muted">
                      <strong className="text-text">Judger Bee:</strong>{" "}
                      {job.judge_notes}
                    </p>

                    {job.reply_snippet && (
                      <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] text-emerald-300">
                        <strong>Reporter Alert:</strong> {job.reply_snippet}
                      </p>
                    )}

                    {!isTrashView && (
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
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Writer Bee Studio + Checker/Reporter Box */}
        <aside className="lg:col-span-5 space-y-6">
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
                generate a tailored pitch.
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
                    placeholder="Click 'AI Tailor' to generate a tailored application message for this role..."
                    className="w-full rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-text focus:border-accent focus:outline-none"
                  />
                </div>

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
              Log an employer reply or run an inbox check — Reporter Bee will
              update the status and dispatch an alert summary.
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
