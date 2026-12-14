import { useState, useEffect, useRef } from "react";
import { Trash2, RotateCcw } from "lucide-react";

const PIPELINE_STAGES = [
  { id: "all", label: "All Leads" },
  { id: "new", label: "New / Ready" },
  { id: "contacted", label: "Waiting Response" },
  { id: "due_followup", label: "7-Day Follow-Up Due" },
  { id: "followed_up", label: "Followed Up" },
  { id: "replied", label: "Replied / Won" },
  { id: "trash", label: "Recently Deleted" },
];

const SEVERITY_STYLES = {
  CRITICAL: "border-red-500/40 bg-red-500/10 text-red-400",
  HIGH: "border-amber-500/40 bg-amber-500/10 text-accent",
  MEDIUM: "border-line bg-bg text-muted",
};

export default function OutsearchTab({ token, onBusyChange, onLeadsChange }) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [maxResults, setMaxResults] = useState(15);
  const [searching, setSearching] = useState(false);
  const [banner, setBanner] = useState("");

  const [leads, setLeads] = useState([]);
  const [trashedLeads, setTrashedLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [stageFilter, setStageFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [emailInput, setEmailInput] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [bodyInput, setBodyInput] = useState("");
  const [sending, setSending] = useState(false);

  const scrapeTimerRef = useRef(null);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Keep AdminPanel's active Outsearch count & Overview analytics in sync
  useEffect(() => {
    onLeadsChange?.(leads.filter((l) => !l.deletedAt && !l.deleted_at));
  }, [leads, onLeadsChange]);

  async function fetchLeads() {
    try {
      const [activeRes, trashRes] = await Promise.all([
        fetch("/api/leads", { headers: authHeaders }),
        fetch("/api/leads?trash=1", { headers: authHeaders }),
      ]);

      if (activeRes.ok) {
        const activeData = await activeRes.json();
        if (activeData.leads) setLeads(activeData.leads);
      } else {
        const errText = await activeRes.text();
        setBanner(
          `Leads API error (${activeRes.status}): ${errText.slice(0, 120)}`,
        );
      }

      if (trashRes.ok) {
        const trashData = await trashRes.json();
        if (trashData.leads) setTrashedLeads(trashData.leads);
      }
    } catch (err) {
      setBanner(`Network error: ${err.message}`);
    } finally {
      setLoadingLeads(false);
    }
  }

  useEffect(() => {
    if (token) fetchLeads();
    return () => {
      if (scrapeTimerRef.current) clearTimeout(scrapeTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleApifySearch(e) {
    e.preventDefault();
    if (!query.trim() || !location.trim()) return;
    setSearching(true);
    setBanner("");
    onBusyChange?.(true);

    try {
      const res = await fetch("/api/leads/search", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ query, location, maxResults }),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(text.slice(0, 140) || "Search failed");
      }
      if (!res.ok) throw new Error(data.error || "Search failed");
      setBanner(data.message);

      if (scrapeTimerRef.current) clearTimeout(scrapeTimerRef.current);
      scrapeTimerRef.current = setTimeout(async () => {
        await fetchLeads();
        onBusyChange?.(false);
      }, 45000);
    } catch (err) {
      setBanner(`Error: ${err.message}`);
      onBusyChange?.(false);
    } finally {
      setSearching(false);
    }
  }

  function openComposer(lead) {
    setSelectedLead(lead);
    setEmailInput(lead.email || "");
    setSubjectInput(lead.draftSubject || "");
    setBodyInput(lead.draftBody || "");
  }

  async function handleSendEmail(isFollowUp = false) {
    if (!selectedLead || !emailInput.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/leads/send-email", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          id: selectedLead.id,
          toEmail: emailInput.trim(),
          subject: isFollowUp ? undefined : subjectInput,
          body: isFollowUp ? undefined : bodyInput,
          isFollowUp,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");

      setBanner(
        `Email sent via darylhans22@gmail.com to ${emailInput}! Status updated to "${data.status}".`,
      );
      setSelectedLead(null);
      await fetchLeads();
    } catch (err) {
      setBanner(`Send Error: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    await fetch("/api/leads", {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ id, status: newStatus }),
    });
    fetchLeads();
  }

  async function handleDeleteLead(lead, permanent = false) {
    if (permanent) {
      setTrashedLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } else {
      const trashedItem = {
        ...lead,
        deleted_at: new Date().toISOString(),
        deletedAt: new Date().toISOString(),
        daysRemaining: 60,
      };
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      setTrashedLeads((prev) => [trashedItem, ...prev]);
    }

    const res = await fetch(
      `/api/leads?id=${encodeURIComponent(lead.id)}${permanent ? "&permanent=1" : ""}`,
      {
        method: "DELETE",
        headers: authHeaders,
        body: JSON.stringify({ id: lead.id, permanent }),
      },
    );
    if (!res.ok) {
      await fetchLeads();
      setBanner("Could not delete lead. Check Supabase deleted_at column.");
      return;
    }
    setBanner(
      permanent
        ? `Permanently deleted "${lead.name}".`
        : `Moved "${lead.name}" to Recently Deleted (auto-deletes in 60 days).`,
    );
  }

  async function handleRestoreLead(lead) {
    const cleanLead = {
      ...lead,
      deleted_at: null,
      deletedAt: null,
      daysRemaining: null,
    };

    setTrashedLeads((prev) => prev.filter((l) => l.id !== lead.id));
    setLeads((prev) => [cleanLead, ...prev]);

    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ id: lead.id, restore: true }),
    });
    if (!res.ok) {
      await fetchLeads();
      return;
    }
    setBanner(`Restored "${lead.name}" back to your pipeline.`);
  }

  const isTrashView = stageFilter === "trash";

  const filteredLeads = isTrashView
    ? trashedLeads
    : leads.filter((lead) => {
        if (stageFilter === "all") return true;
        if (stageFilter === "due_followup") return lead.followUpDue;
        if (stageFilter === "replied")
          return lead.status === "replied" || lead.status === "won";
        return lead.status === stageFilter;
      });

  const dueCount = leads.filter((l) => l.followUpDue).length;

  return (
    <div className="space-y-8">
      {/* Apify Google Maps Scraper Search Bar */}
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-accent">
              Apify Google Maps Scraper · AI Audit
            </span>
            <h2 className="font-display text-2xl text-text mt-1">
              Outsearch Lead Engine
            </h2>
          </div>
          <button
            type="button"
            onClick={fetchLeads}
            className="self-start sm:self-auto rounded-full border border-line bg-bg px-4 py-1.5 font-mono text-xs text-muted hover:border-accent hover:text-accent transition"
          >
            ↻ Refresh Pipeline
          </button>
        </div>

        <form
          onSubmit={handleApifySearch}
          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_110px_auto] gap-3"
        >
          <input
            type="text"
            placeholder="Niche (e.g. Roofing contractor, Plumber)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <input
            type="text"
            placeholder="Location (e.g. Birmingham, AL)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-xs text-text placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <input
            type="number"
            min={5}
            max={50}
            value={maxResults}
            onChange={(e) => setMaxResults(e.target.value)}
            title="Max places to scrape"
            className="rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-xs text-text focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl bg-text text-bg px-5 py-2.5 font-mono text-xs font-medium hover:bg-accent disabled:opacity-50 transition"
          >
            {searching ? "Scraping..." : "Find Leads"}
          </button>
        </form>

        {banner && (
          <div className="mt-4 rounded-xl border border-accent/40 bg-bg px-4 py-2.5 font-mono text-xs text-accent">
            {banner}
          </div>
        )}
      </div>

      {/* Pipeline Stage Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {PIPELINE_STAGES.map((stage) => (
          <button
            key={stage.id}
            type="button"
            onClick={() => setStageFilter(stage.id)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs transition ${
              stageFilter === stage.id
                ? "bg-text text-bg border-text font-medium"
                : stage.id === "trash"
                  ? "border-line bg-surface text-muted hover:text-red-400"
                  : "border-line bg-surface text-muted hover:text-text"
            }`}
          >
            {stage.label}
            {stage.id === "due_followup" && dueCount > 0 && (
              <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-400">
                {dueCount}
              </span>
            )}
            {stage.id === "trash" && trashedLeads.length > 0 && (
              <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-400">
                {trashedLeads.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {isTrashView && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 font-mono text-xs text-amber-200">
          Items in Recently Deleted can be restored anytime and are permanently
          removed after 60 days.
        </div>
      )}

      {/* Filtered Leads List */}
      {loadingLeads ? (
        <p className="font-mono text-xs text-muted">Loading pipeline...</p>
      ) : filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center font-mono text-xs text-muted">
          {isTrashView
            ? "Recently Deleted is empty."
            : "No leads in this stage yet. Run an Apify search above to pull growing local businesses."}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border border-line bg-surface p-6 transition hover:border-accent/50"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                        SEVERITY_STYLES[lead.severity] || SEVERITY_STYLES.MEDIUM
                      }`}
                    >
                      {lead.severity} ALERT
                    </span>
                    {isTrashView && (
                      <span className="rounded-md border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 font-mono text-[10px] text-red-300">
                        {lead.daysRemaining ?? 60} DAYS LEFT
                      </span>
                    )}
                    {!isTrashView && lead.followUpDue && (
                      <span className="rounded-md border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 font-mono text-[10px] text-red-300">
                        7-DAY FOLLOW-UP DUE
                      </span>
                    )}
                    <span className="font-mono text-xs text-muted">
                      {lead.category} · ★ {lead.rating || "N/A"} (
                      {lead.reviewsCount} reviews)
                    </span>
                  </div>

                  <h3 className="font-display text-xl text-text">
                    {lead.name}
                  </h3>

                  <p className="font-mono text-xs text-accent">
                    Situation: {lead.situation}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-muted">
                    <span>
                      Website:{" "}
                      {lead.website ? (
                        <a
                          href={lead.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-accent underline"
                        >
                          {lead.website}
                        </a>
                      ) : (
                        <span className="text-red-400">None Found</span>
                      )}
                    </span>
                    {lead.phone && <span>Phone: {lead.phone}</span>}
                    <span>
                      Email:{" "}
                      {lead.email ? (
                        <a
                          href={`mailto:${lead.email}`}
                          className="text-emerald-400 underline"
                        >
                          {lead.email}
                        </a>
                      ) : (
                        <span className="text-faint">None on site</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {isTrashView ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRestoreLead(lead)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-300 hover:bg-emerald-500/20 transition"
                      >
                        <RotateCcw size={13} />
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLead(lead, true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 font-mono text-xs text-red-400 hover:bg-red-500/20 transition"
                      >
                        <Trash2 size={13} />
                        Delete Forever
                      </button>
                    </>
                  ) : (
                    <>
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(lead.id, e.target.value)
                        }
                        className="rounded-xl border border-line bg-bg px-3 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
                      >
                        <option value="new">New Lead</option>
                        <option value="contacted">Waiting for Response</option>
                        <option value="followed_up">Followed Up (Day 7)</option>
                        <option value="replied">Replied</option>
                        <option value="won">Closed / Won</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => openComposer(lead)}
                        className="rounded-xl bg-text text-bg px-4 py-2 font-mono text-xs font-medium hover:bg-accent transition"
                      >
                        {lead.followUpDue
                          ? "Send 7-Day Follow-Up"
                          : lead.status === "contacted"
                            ? "Resend / Follow-Up"
                            : "AI Send Gmail"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteLead(lead, false)}
                        title="Move to Recently Deleted"
                        className="p-2 rounded-xl border border-line bg-bg text-faint hover:text-red-400 hover:border-red-400/50 transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Email Preview & Gmail Dispatch Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  Sending via darylhans22@gmail.com
                </span>
                <h4 className="font-display text-xl text-text">
                  AI Pitch for {selectedLead.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="font-mono text-xs text-muted hover:text-text"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-mono text-[11px] text-muted mb-1">
                  Recipient Email
                </label>
                <input
                  type="email"
                  placeholder="owner@business.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg px-3.5 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-muted mb-1">
                  AI-Generated Subject
                </label>
                <input
                  type="text"
                  value={subjectInput}
                  onChange={(e) => setSubjectInput(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg px-3.5 py-2 font-mono text-xs text-text focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-muted mb-1">
                  AI-Generated Email Body
                </label>
                <textarea
                  rows={7}
                  value={bodyInput}
                  onChange={(e) => setBodyInput(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg p-3.5 font-mono text-xs leading-relaxed text-text focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              {selectedLead.status === "contacted" && (
                <button
                  type="button"
                  disabled={sending || !emailInput}
                  onClick={() => handleSendEmail(true)}
                  className="rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-xs text-text hover:border-accent disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Auto-Generate & Send 7-Day Bump"}
                </button>
              )}
              <button
                type="button"
                disabled={sending || !emailInput}
                onClick={() => handleSendEmail(false)}
                className="rounded-xl bg-text text-bg px-5 py-2.5 font-mono text-xs font-medium hover:bg-accent disabled:opacity-50"
              >
                {sending
                  ? "Sending via Gmail..."
                  : "Send Email & Move to Waiting"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
