import React, { useState } from "react";
import { X, ShieldAlert, PlusCircle, Sparkles, Check, AlertTriangle, Zap } from "lucide-react";
import confetti from "canvas-confetti";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUrl?: string;
  initialBrand?: string;
  onReportSubmitted: (report: any, points: number) => void;
  reporterUsername: string;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  initialUrl = "",
  initialBrand = "",
  onReportSubmitted,
  reporterUsername,
}) => {
  const [url, setUrl] = useState(initialUrl);
  const [targetBrand, setTargetBrand] = useState(initialBrand || "PayPal");
  const [category, setCategory] = useState("Credential Harvesting");
  const [description, setDescription] = useState("");
  const [evidence, setEvidence] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !description.trim()) {
      setError("Please provide both the suspicious URL and a threat description.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          targetBrand,
          category,
          description: description.trim(),
          evidence: evidence.trim() || "User flagged phishing campaign.",
          reporterUsername,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit report.");
      }

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#f43f5e", "#10b981", "#fbbf24"],
      });

      onReportSubmitted(data.report, data.pointsAwarded || 100);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to submit threat report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Title */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300 font-mono">
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
            <span>Crowdsourced Phish Bounty</span>
          </div>
          <h2 className="text-xl font-bold text-white font-mono">
            Submit Suspicious Link to Threat Feed
          </h2>
          <p className="text-xs text-slate-400">
            Submit a suspected phishing URL to warn the community. Verified submissions earn you <strong>+100 Bounty Points (XP)</strong>.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              Suspicious URL *
            </label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. http://paypal-verify-account71.xyz/login"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-white font-mono focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-mono">
                Target Brand Impersonated
              </label>
              <select
                value={targetBrand}
                onChange={(e) => setTargetBrand(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono focus:border-rose-500 focus:outline-none"
              >
                <option value="PayPal">PayPal</option>
                <option value="Apple">Apple / iCloud</option>
                <option value="Google">Google / Gmail</option>
                <option value="Microsoft">Microsoft 365 / Outlook</option>
                <option value="MetaMask">MetaMask / Web3 Wallet</option>
                <option value="Netflix">Netflix</option>
                <option value="Amazon">Amazon</option>
                <option value="Chase Bank">Chase Bank</option>
                <option value="Bank of America">Bank of America</option>
                <option value="DocuSign">DocuSign</option>
                <option value="Steam">Steam Community</option>
                <option value="Other">Other / Generic</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1 font-mono">
                Threat Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono focus:border-rose-500 focus:outline-none"
              >
                <option value="Credential Harvesting">Credential Harvesting</option>
                <option value="Financial Scam">Financial Scam</option>
                <option value="Crypto Drainer">Crypto Drainer</option>
                <option value="Spear Phishing">Spear Phishing</option>
                <option value="Subscription Fraud">Subscription Fraud</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              Threat Description / Lure *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the scam (e.g. Sent via SMS claiming suspended debit card with urgent 15-minute countdown clock...)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              Forensic Evidence Notes (Optional)
            </label>
            <input
              type="text"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder="e.g. Non-HTTPS link, recently registered .top TLD, homoglyph spelling"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-white font-mono focus:border-rose-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Bounty Reward Notice */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              <span className="text-xs text-amber-200 font-mono">Hunter Bounty Reward</span>
            </div>
            <span className="text-xs font-bold font-mono text-amber-300">+100 Bounty Points (XP)</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-rose-400 transition-all shadow-lg shadow-rose-500/20 disabled:opacity-50"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{submitting ? "Submitting..." : "Submit Threat Report"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
