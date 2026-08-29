import React, { useState } from "react";
import {
  Shield,
  Clock,
  Lock,
  Unlock,
  KeyRound,
  Download,
  Trash2,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Activity,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Eye,
  Settings
} from "lucide-react";
import { ScanResult, UserAuth, ThreatReport } from "../types";

interface SecurityDashboardProps {
  scanHistory: ScanResult[];
  onClearHistory: () => void;
  onSelectUrlToScan: (url: string) => void;
  user: UserAuth;
  onToggle2FA: () => void;
}

export const SecurityDashboard: React.FC<SecurityDashboardProps> = ({
  scanHistory,
  onClearHistory,
  onSelectUrlToScan,
  user,
  onToggle2FA,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"history" | "security" | "moderation">("history");
  const [moderationReports, setModerationReports] = useState<ThreatReport[]>([]);
  const [loadingMod, setLoadingMod] = useState(false);
  const [modSuccessMsg, setModSuccessMsg] = useState<string | null>(null);

  const fetchModerationReports = async () => {
    setLoadingMod(true);
    try {
      const res = await fetch("/api/reports?filter=pending");
      const data = await res.json();
      setModerationReports(data.reports || []);
    } catch (e) {
      console.error("Failed to load moderation reports", e);
    } finally {
      setLoadingMod(false);
    }
  };

  const handleModerate = async (id: string, status: "verified_threat" | "false_positive") => {
    try {
      await fetch(`/api/reports/${id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setModSuccessMsg(`Report ${id} marked as ${status.replace("_", " ").toUpperCase()}`);
      setTimeout(() => setModSuccessMsg(null), 3000);
      setModerationReports((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      console.error("Moderation action failed", e);
    }
  };

  const exportHistoryJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scanHistory, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `phishguard_scan_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-300">
              <Settings className="h-3.5 w-3.5" />
              <span>Security Operations & Telemetry</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              SecOps Console & Personal History
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage account authentication security, review forensic scan logs, and oversee crowdsourced threat moderation.
            </p>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-950 p-1 border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setActiveSubTab("history")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeSubTab === "history"
                  ? "bg-slate-800 text-emerald-300 font-mono shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Scan Logs ({scanHistory.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab("security")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeSubTab === "security"
                  ? "bg-slate-800 text-emerald-300 font-mono shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Auth & 2FA</span>
            </button>

            <button
              onClick={() => {
                setActiveSubTab("moderation");
                fetchModerationReports();
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeSubTab === "moderation"
                  ? "bg-slate-800 text-emerald-300 font-mono shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Moderation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub Tab: Scan History */}
      {activeSubTab === "history" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold text-white text-base font-mono flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-400" />
              <span>Personal Threat Inspection Logs</span>
            </h3>

            {scanHistory.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={exportHistoryJSON}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-all font-mono"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-all font-mono"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear History</span>
                </button>
              </div>
            )}
          </div>

          {scanHistory.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-3">
              <Clock className="h-8 w-8 text-slate-600 mx-auto" />
              <h4 className="font-bold text-white text-sm font-mono">No scans performed yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Any link you inspect using the URL Scanner will automatically be recorded here for future reference and compliance export.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-lg">
              <div className="divide-y divide-slate-800">
                {scanHistory.map((scan) => (
                  <div
                    key={scan.scanId}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/30 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                            scan.verdict === "DANGEROUS"
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                              : scan.verdict === "SUSPICIOUS"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {scan.verdict} ({scan.riskScore}/100)
                        </span>

                        {scan.targetedBrand && (
                          <span className="rounded bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-mono text-indigo-300">
                            Impersonated: {scan.targetedBrand}
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(scan.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="font-mono text-xs sm:text-sm font-bold text-slate-200 break-all">
                        {scan.url}
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-1">{scan.aiExplanation.summary}</p>
                    </div>

                    <div className="shrink-0">
                      <button
                        onClick={() => onSelectUrlToScan(scan.url)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-slate-700 font-mono"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Re-Analyze</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub Tab: Security & 2FA */}
      {activeSubTab === "security" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 2FA Configuration */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-white text-base font-mono">
                Two-Factor Authentication (2FA)
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Add a hardware token or TOTP authenticator app (Google Authenticator, YubiKey) to protect your Hunter account and bounty credentials.
            </p>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white font-mono">2FA Status</div>
                <div className="text-[11px] text-slate-400">
                  {user.twoFactorEnabled ? "Active & Enforced (TOTP Algorithm)" : "Disabled (Standard password only)"}
                </div>
              </div>

              <button
                onClick={onToggle2FA}
                className={`rounded-xl px-4 py-2 text-xs font-bold font-mono transition-all border ${
                  user.twoFactorEnabled
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                }`}
                id="btn-toggle-2fa"
              >
                {user.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA Protection"}
              </button>
            </div>

            {user.twoFactorEnabled && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center gap-2 text-xs text-emerald-300 font-mono">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Security Token Active: Ready for elevated threat moderation actions.</span>
              </div>
            )}
          </div>

          {/* Privacy & Threat API Compliance */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-cyan-400" />
              <h3 className="font-bold text-white text-base font-mono">API Rate Limits & Privacy</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              PhishGuard protects submitted URLs with sanitization, cryptographic caching, and strict non-retention of sensitive private session cookies.
            </p>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Scan API Rate Limit:</span>
                <span className="text-emerald-400 font-bold">60 requests / minute</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Cache TTL:</span>
                <span className="text-slate-200">30 minutes in-memory Redis layer</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">AI Model Provider:</span>
                <span className="text-slate-200">Gemini 3.7 Flash Threat Engine</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tab: Admin Moderation */}
      {activeSubTab === "moderation" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base font-mono flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Threat Moderation Queue</span>
              </h3>
              <p className="text-xs text-slate-400">
                Review submitted suspicious URLs awaiting community verification.
              </p>
            </div>

            <button
              onClick={fetchModerationReports}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-mono text-slate-300 hover:bg-slate-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh Queue</span>
            </button>
          </div>

          {modSuccessMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300 font-mono">
              {modSuccessMsg}
            </div>
          )}

          {loadingMod ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center text-xs text-slate-400 font-mono">
              Loading pending verification queue...
            </div>
          ) : moderationReports.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
              <h4 className="font-bold text-white text-sm font-mono">Queue is clear!</h4>
              <p className="text-xs text-slate-400">No pending reports require moderation review at this time.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {moderationReports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-rose-500/20 text-rose-300 font-mono px-2 py-0.5 border border-rose-500/30">
                      {report.category} • Target: {report.targetBrand}
                    </span>
                    <span className="text-slate-400 font-mono">
                      Reported by {report.reportedBy} ({report.upvotes} Upvotes)
                    </span>
                  </div>

                  <div className="font-mono text-xs font-bold text-rose-300 break-all bg-slate-950 p-2 rounded-lg border border-slate-800">
                    {report.url}
                  </div>

                  <p className="text-xs text-slate-300">{report.description}</p>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => handleModerate(report.id, "false_positive")}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                    >
                      Dismiss (False Positive)
                    </button>
                    <button
                      onClick={() => handleModerate(report.id, "verified_threat")}
                      className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Verify & Blacklist Threat (+150 Hunter XP)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
