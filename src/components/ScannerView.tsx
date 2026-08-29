import React, { useState, useEffect } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Zap,
  Globe,
  Lock,
  Unlock,
  Server,
  Activity,
  Copy,
  Check,
  Share2,
  Flag,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  Info,
  Clock,
  Layers
} from "lucide-react";
import { ScanResult, TelemetryStats } from "../types";
import confetti from "canvas-confetti";

interface ScannerViewProps {
  onScanComplete: (result: ScanResult) => void;
  onOpenReportModalWithUrl: (url: string, brand?: string) => void;
  onNavigateToDrills: () => void;
  telemetryStats: TelemetryStats | null;
}

const SAMPLE_URLS = [
  { label: "Legitimate: Google", url: "https://www.google.com", type: "safe" },
  { label: "Typosquat: PayPal", url: "http://paypa1-security-verify-alert.net/auth", type: "phish" },
  { label: "Apple ID Theft", url: "https://apple-id-auth-verify-account.top/login", type: "phish" },
  { label: "Crypto Drainer", url: "https://metamask-claim-airdrop-bonus.io/connect", type: "phish" },
  { label: "DocuSign Fake", url: "https://docusign-pending-wire-transfer.link/review", type: "phish" },
  { label: "Suspicious IP Link", url: "http://185.220.101.42/secure/banking", type: "phish" },
];

export const ScannerView: React.FC<ScannerViewProps> = ({
  onScanComplete,
  onOpenReportModalWithUrl,
  onNavigateToDrills,
  telemetryStats,
}) => {
  const [urlInput, setUrlInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const scanSteps = [
    "Resolving DNS & Host IP Geolocation...",
    "Validating SSL/TLS Certificate & Cipher Suite...",
    "Analyzing Domain Registration Age & WHOIS Records...",
    "Cross-referencing Global Threat Intelligence & Blacklists...",
    "Scanning for Typosquatting & Homoglyph Brand Impersonation...",
    "Calculating Shannon Entropy & Subdomain Traversal...",
    "Synthesizing Gemini AI Threat Intelligence Context...",
  ];

  const handleScan = async (targetUrl?: string) => {
    const raw = (targetUrl || urlInput).trim();
    if (!raw) {
      setErrorMessage("Please enter a URL to inspect.");
      return;
    }

    setErrorMessage(null);
    setIsScanning(true);
    setScanResult(null);
    setScanStep(0);

    // Progressive step indicator
    const interval = setInterval(() => {
      setScanStep((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 380);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: raw }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Scan failed.");
      }

      clearInterval(interval);
      setScanResult(data);
      onScanComplete(data);

      if (data.verdict === "SAFE") {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#10b981", "#34d399", "#6ee7b7"],
        });
      }
    } catch (err: any) {
      clearInterval(interval);
      setErrorMessage(err.message || "An unexpected error occurred during scan.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopyReport = () => {
    if (!scanResult) return;
    const summary = `[PhishGuard Threat Report]
URL: ${scanResult.url}
Verdict: ${scanResult.verdict} (Risk Score: ${scanResult.riskScore}/100)
Attack Vector: ${scanResult.aiExplanation.attackVector}
Domain Age: ~${scanResult.domainAgeDays} days
SSL Status: ${scanResult.sslStatus}
Summary: ${scanResult.aiExplanation.summary}
Scanned: ${new Date(scanResult.timestamp).toLocaleString()}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Threat Telemetry Ticker */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Daily Scans Processed</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-white">
            {telemetryStats ? telemetryStats.scansToday.toLocaleString() : "14,892"}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span>Live telemetry active</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Threats Neutralized</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-rose-400">
            {telemetryStats ? telemetryStats.activeThreatsBlocked.toLocaleString() : "3,415"}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Blacklisted malicious URLs</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Community Bounty Pool</span>
            <Zap className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-amber-300">
            {telemetryStats ? telemetryStats.communityBountyPool.toLocaleString() : "125,000"} XP
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Available hunter rewards</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Security Hunters</span>
            <Globe className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-cyan-300">
            {telemetryStats ? telemetryStats.verifiedContributors.toLocaleString() : "1,425"}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Crowdsourced sentinels</p>
        </div>
      </div>

      {/* Hero Scanner Box */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl cyber-grid">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Dual-Engine Analysis: Heuristics + Gemini AI</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-mono">
            Analyze Any URL for Phishing & Scams
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Inspect suspicious links in real time. We examine domain age, SSL telemetry, typosquatting traps, homoglyph deception, and blacklist signatures.
          </p>

          {/* Search Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleScan();
            }}
            className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-2xl mx-auto text-left"
          >
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Search className="h-5 w-5" />
              </div>
              <input
                id="url-scan-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste or type suspicious link (e.g., https://apple-verify-login.xyz)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 pl-11 pr-24 py-3.5 text-sm text-white placeholder-slate-500 shadow-inner focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono"
                disabled={isScanning}
              />
              {urlInput && (
                <button
                  type="button"
                  onClick={() => setUrlInput("")}
                  className="absolute inset-y-0 right-3 flex items-center text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              id="btn-scan-submit"
              type="submit"
              disabled={isScanning}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02]"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 text-slate-950" />
                  <span>Scan Link</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Preset Badges */}
          <div className="mt-4 pt-2">
            <p className="text-xs text-slate-400 font-medium mb-2">Or test sample security attack vectors:</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SAMPLE_URLS.map((sample, idx) => (
                <button
                  key={idx}
                  id={`sample-chip-${idx}`}
                  type="button"
                  onClick={() => {
                    setUrlInput(sample.url);
                    handleScan(sample.url);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono transition-all border ${
                    sample.type === "safe"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  }`}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300 max-w-xl mx-auto flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Progressing Scan Radar */}
      {isScanning && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-8 text-center space-y-4">
          <div className="relative mx-auto h-24 w-24 rounded-full border-2 border-emerald-500/30 bg-slate-950 radar-sweep flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <Activity className="h-8 w-8 text-emerald-400 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white font-mono">Running Deep Cyber Threat Inspection</h3>
            <p className="text-xs text-emerald-400 font-mono animate-pulse">
              {scanSteps[scanStep]}
            </p>
          </div>
          <div className="w-full max-w-md mx-auto bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-400 h-full transition-all duration-300 ease-out"
              style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Detailed Scan Results */}
      {scanResult && !isScanning && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Main Verdict Card */}
          <div
            className={`rounded-2xl border p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden ${
              scanResult.verdict === "DANGEROUS"
                ? "border-rose-500/50 bg-gradient-to-b from-rose-950/40 via-slate-900 to-slate-950 shadow-[0_0_40px_rgba(244,63,94,0.15)]"
                : scanResult.verdict === "SUSPICIOUS"
                ? "border-amber-500/50 bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.15)]"
                : "border-emerald-500/50 bg-gradient-to-b from-emerald-950/40 via-slate-900 to-slate-950 shadow-[0_0_40px_rgba(16,185,129,0.15)]"
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Verdict Text & URL */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-extrabold uppercase font-mono tracking-wider ${
                      scanResult.verdict === "DANGEROUS"
                        ? "bg-rose-500 text-slate-950 shadow-lg shadow-rose-500/30"
                        : scanResult.verdict === "SUSPICIOUS"
                        ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30"
                        : "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-400/30"
                    }`}
                  >
                    {scanResult.verdict === "DANGEROUS" && <ShieldAlert className="h-4 w-4" />}
                    {scanResult.verdict === "SUSPICIOUS" && <AlertTriangle className="h-4 w-4" />}
                    {scanResult.verdict === "SAFE" && <ShieldCheck className="h-4 w-4" />}
                    <span>VERDICT: {scanResult.verdict}</span>
                  </div>

                  {scanResult.targetedBrand && (
                    <span className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300 font-mono">
                      Target Impersonated: {scanResult.targetedBrand}
                    </span>
                  )}

                  {scanResult.isCached && (
                    <span className="rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-400 font-mono">
                      Cached Result
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white font-mono break-all">
                    {scanResult.url}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono">
                    <span>Host Domain: <strong className="text-slate-200">{scanResult.domain}</strong></span>
                    <span>•</span>
                    <span>Protocol: <strong className="text-slate-200">{scanResult.protocol}</strong></span>
                    <span>•</span>
                    <span>Scanned: {new Date(scanResult.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>

              {/* Risk Score Dial */}
              <div className="flex items-center gap-4 bg-slate-950/70 border border-slate-800 p-4 rounded-2xl shrink-0">
                <div className="text-center">
                  <div className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
                    Calculated Risk
                  </div>
                  <div
                    className={`text-4xl font-extrabold font-mono mt-0.5 ${
                      scanResult.riskScore >= 70
                        ? "text-rose-400"
                        : scanResult.riskScore >= 30
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {scanResult.riskScore}<span className="text-lg text-slate-500 font-normal">/100</span>
                  </div>
                </div>
                <div className="w-32 bg-slate-800 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      scanResult.riskScore >= 70
                        ? "bg-rose-500"
                        : scanResult.riskScore >= 30
                        ? "bg-amber-400"
                        : "bg-emerald-400"
                    }`}
                    style={{ width: `${scanResult.riskScore}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Quick Action Toolbar */}
            <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
                  id="btn-copy-report"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Report Copied!" : "Copy Report"}</span>
                </button>

                <button
                  onClick={() => handleScan(scanResult.url)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-scan</span>
                </button>
              </div>

              {scanResult.verdict !== "SAFE" && (
                <button
                  onClick={() => onOpenReportModalWithUrl(scanResult.url, scanResult.targetedBrand || undefined)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-rose-400 transition-all shadow-lg shadow-rose-500/20"
                  id="btn-report-from-scan"
                >
                  <Flag className="h-3.5 w-3.5 fill-slate-950" />
                  <span>Submit to Threat Feed (+100 Bounty XP)</span>
                </button>
              )}
            </div>
          </div>

          {/* AI Threat Briefing & Heuristic Flags 2-Column */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: AI Intelligence Briefing */}
            <div className="lg:col-span-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  <h3 className="font-bold text-white text-sm font-mono">AI Threat Intelligence</h3>
                </div>
                <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-400">
                  {scanResult.aiExplanation.confidence}% Confidence
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-1.5">
                <div className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                  Attack Vector Classification
                </div>
                <div className="text-sm font-bold text-white font-mono flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                  <span>{scanResult.aiExplanation.attackVector}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-300">Executive Threat Summary</div>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                  {scanResult.aiExplanation.summary}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">Recommended User Actions</div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {scanResult.aiExplanation.recommendedActions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/50">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Col: Heuristics & Telemetry Flags */}
            <div className="lg:col-span-2 space-y-6">
              {/* Flagged Anomalies */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-cyan-400" />
                    <h3 className="font-bold text-white text-sm font-mono">
                      Heuristic Trigger Flags ({scanResult.flags.length})
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400">
                    {scanResult.flags.length === 0 ? "No anomalies found" : "Security anomalies detected"}
                  </span>
                </div>

                {scanResult.flags.length === 0 ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center text-xs text-emerald-300">
                    <ShieldCheck className="h-6 w-6 text-emerald-400 mx-auto mb-1.5" />
                    All heuristic security tests passed cleanly without red flags.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {scanResult.flags.map((flag, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold font-mono uppercase ${
                                flag.severity === "CRITICAL"
                                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                  : flag.severity === "HIGH"
                                  ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                  : flag.severity === "MEDIUM"
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                  : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                              }`}
                            >
                              {flag.severity}
                            </span>
                            <span className="font-bold text-xs text-white">{flag.title}</span>
                          </div>
                          <p className="text-xs text-slate-400">{flag.detail}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="text-xs font-mono font-bold text-rose-400">
                            +{flag.scoreImpact} Risk Pts
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Technical Telemetry Grid */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-emerald-400" />
                  <h3 className="font-bold text-white text-sm font-mono">Deep URL Infrastructure Telemetry</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">Domain Age</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block">
                      ~{scanResult.domainAgeDays} Days Old
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {scanResult.domainAgeDays < 14 ? "⚠️ High Risk (< 14 days)" : "Established domain"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">SSL / TLS Certificate</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block flex items-center gap-1">
                      {scanResult.protocol === "https:" ? (
                        <Lock className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5 text-rose-400" />
                      )}
                      <span className="truncate">{scanResult.sslStatus}</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Protocol: {scanResult.protocol}</span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">String Shannon Entropy</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block">
                      {scanResult.entropy} bits
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {scanResult.entropy > 3.8 ? "⚠️ High randomness / DGA" : "Normal linguistic pattern"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">Domain Registrar</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block truncate">
                      {scanResult.registrar}
                    </span>
                    <span className="text-[10px] text-slate-400">WHOIS Records Verified</span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">Host Geolocation / ASN</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block truncate">
                      {scanResult.ipLocation}
                    </span>
                    <span className="text-[10px] text-slate-400">Edge Proxy Network</span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="text-slate-500 block">Brand Homoglyph Check</span>
                    <span className="text-white font-mono font-bold text-sm mt-0.5 block truncate">
                      {scanResult.targetedBrand ? `Matched: ${scanResult.targetedBrand}` : "No Typosquat Match"}
                    </span>
                    <span className="text-[10px] text-slate-400">Target brand cross-match</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gamified PhishDrill Academy Teaser Card */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/50 via-slate-900 to-slate-900 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Zap className="h-3.5 w-3.5 text-indigo-400" />
            <span>Interactive Security Training</span>
          </div>
          <h3 className="text-xl font-extrabold text-white font-mono">
            Test Your Threat Detection Instincts in PhishDrill Academy
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Spot simulated phishing traps, homoglyphs, and urgent refund lures. Earn Hunter XP, level up your Sentinel rank, and collect badges!
          </p>
        </div>

        <button
          onClick={onNavigateToDrills}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/30 shrink-0 hover:scale-105"
          id="btn-jump-to-drills"
        >
          <span>Start Drill (+300 XP)</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
