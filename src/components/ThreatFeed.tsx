import React, { useState, useEffect } from "react";
import {
  Radio,
  PlusCircle,
  Search,
  Filter,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ExternalLink,
  Clock,
  User,
  Sparkles,
  RefreshCw,
  Eye,
  CheckCircle2
} from "lucide-react";
import { ThreatReport } from "../types";

interface ThreatFeedProps {
  onOpenReportModal: () => void;
  onSelectUrlToScan: (url: string) => void;
  onVoteSuccess?: () => void;
}

export const ThreatFeed: React.FC<ThreatFeedProps> = ({
  onOpenReportModal,
  onSelectUrlToScan,
  onVoteSuccess,
}) => {
  const [reports, setReports] = useState<ThreatReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"all" | "verified" | "pending">("all");
  const [votedMap, setVotedMap] = useState<Record<string, "up" | "down">>({});

  const categories = [
    "ALL",
    "Credential Harvesting",
    "Financial Scam",
    "Crypto Drainer",
    "Spear Phishing",
    "Subscription Fraud",
  ];

  const fetchReports = async () => {
    setLoading(true);
    try {
      let url = `/api/reports?category=${selectedCategory}`;
      if (statusFilter !== "all") {
        url += `&filter=${statusFilter}`;
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url);
      const data = await res.json();
      setReports(data.reports || []);
    } catch (e) {
      console.error("Failed to load threat reports", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedCategory, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReports();
  };

  const handleVote = async (reportId: string, type: "up" | "down") => {
    if (votedMap[reportId]) return;

    // Optimistic UI update
    setVotedMap((prev) => ({ ...prev, [reportId]: type }));
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const upvotes = type === "up" ? r.upvotes + 1 : r.upvotes;
          const downvotes = type === "down" ? r.downvotes + 1 : r.downvotes;
          const verifiedByCommunity = upvotes >= 5 ? true : r.verifiedByCommunity;
          return { ...r, upvotes, downvotes, verifiedByCommunity };
        }
        return r;
      })
    );

    try {
      await fetch(`/api/reports/${reportId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (onVoteSuccess) onVoteSuccess();
    } catch (e) {
      console.error("Vote failed", e);
    }
  };

  // Safe defanged URL display helper (e.g. hxxps://domain[.]com)
  const defangUrl = (u: string) => {
    return u
      .replace(/^https?:\/\//i, (m) => (m.toLowerCase().startsWith("https") ? "hxxps://" : "hxxp://"))
      .replace(/\./g, "[.]");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
              <Radio className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
              <span>Live Crowdsourced Threat Feed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              Community Phishing Intel & Reports
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Real-time threat alerts submitted by security hunters worldwide. Upvote verified malicious lures to help the community blacklist them and earn bounty points.
            </p>
          </div>

          <button
            onClick={onOpenReportModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-rose-400 transition-all shadow-lg shadow-rose-500/30 shrink-0 hover:scale-105"
            id="btn-report-threat-main"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit Suspicious Link (+100 XP)</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-6 pt-6 border-t border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by brand, URL, or keyword..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none font-mono"
            />
          </form>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => setStatusFilter("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                statusFilter === "all"
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              All Reports
            </button>
            <button
              onClick={() => setStatusFilter("verified")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                statusFilter === "verified"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Verified Threats
            </button>
            <button
              onClick={() => setStatusFilter("pending")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                statusFilter === "pending"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              Under Review
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1 text-xs font-mono transition-all border ${
                selectedCategory === cat
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-3">
          <RefreshCw className="h-6 w-6 animate-spin text-emerald-400 mx-auto" />
          <p className="text-xs font-mono text-slate-400">Loading threat intelligence records...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-3">
          <ShieldAlert className="h-8 w-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white font-mono">No threat reports match your filters</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search keywords, category filters, or be the first hunter to submit a report!
          </p>
          <button
            onClick={onOpenReportModal}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-slate-950"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit New Threat</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 backdrop-blur-sm hover:border-slate-700 transition-all space-y-4 shadow-lg"
            >
              {/* Header: Badges & Reporter */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase ${
                      report.severity === "CRITICAL"
                        ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                        : report.severity === "HIGH"
                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {report.severity}
                  </span>

                  <span className="rounded-lg bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono text-slate-200 border border-slate-700">
                    {report.category}
                  </span>

                  <span className="rounded-lg bg-indigo-500/10 border border-indigo-500/30 px-2.5 py-0.5 text-[11px] font-mono text-indigo-300">
                    Target: <strong>{report.targetBrand}</strong>
                  </span>

                  {report.verifiedByCommunity ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-lg">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified Threat</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-medium text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Review In Progress ({report.upvotes}/5 votes)</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <span>Reported by</span>
                  <span className="font-semibold text-slate-200 font-mono flex items-center gap-1">
                    <User className="h-3 w-3 text-emerald-400" />
                    {report.reportedBy}
                  </span>
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                    {report.reporterBadge}
                  </span>
                  <span>•</span>
                  <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* URL & Risk Details */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-mono text-sm font-bold text-rose-300 break-all">
                    {defangUrl(report.url)}
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">Risk Score:</span>
                    <span className="text-sm font-bold font-mono text-rose-400">
                      {report.riskScore}/100
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{report.description}</p>

                {report.evidence && (
                  <div className="text-[11px] text-slate-400 font-mono pt-1 border-t border-slate-800/80 flex items-center gap-1.5">
                    <span className="text-slate-500">Evidence:</span>
                    <span>{report.evidence}</span>
                  </div>
                )}
              </div>

              {/* Footer: Voting & Re-Scan Action */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleVote(report.id, "up")}
                    disabled={!!votedMap[report.id]}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                      votedMap[report.id] === "up"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>Confirm Threat ({report.upvotes})</span>
                  </button>

                  <button
                    onClick={() => handleVote(report.id, "down")}
                    disabled={!!votedMap[report.id]}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all border ${
                      votedMap[report.id] === "down"
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>False Positive ({report.downvotes})</span>
                  </button>
                </div>

                <button
                  onClick={() => onSelectUrlToScan(report.url)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-slate-700 hover:text-emerald-200 transition-all font-mono"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspect in URL Analyzer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
