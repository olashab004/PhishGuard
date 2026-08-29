import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { ScannerView } from "./components/ScannerView";
import { ThreatFeed } from "./components/ThreatFeed";
import { DrillAcademy } from "./components/DrillAcademy";
import { LeaderboardView } from "./components/LeaderboardView";
import { SecurityDashboard } from "./components/SecurityDashboard";
import { ReportModal } from "./components/ReportModal";
import { AuthModal } from "./components/AuthModal";
import { ScanResult, UserAuth, TelemetryStats } from "./types";
import { Shield, Radio, Terminal, Trophy, Award, Lock, Heart, CheckCircle2, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

const INITIAL_USER: UserAuth = {
  id: "hunter-5",
  name: "Agent Guardian",
  username: "SecOps_Commander",
  email: "secops.commander@phishguard.io",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  points: 1250,
  scansPerformed: 24,
  reportsSubmitted: 16,
  rankTitle: "Cyber Cadet",
  twoFactorEnabled: true,
  role: "admin",
  earnedBadges: [
    {
      id: "b1",
      name: "First Blood",
      description: "Submitted your first confirmed phishing link.",
      icon: "🩸",
      unlockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      tier: "bronze",
    },
    {
      id: "b2",
      name: "Scanner Rookie",
      description: "Inspected 20+ URLs with heuristic breakdown.",
      icon: "🔍",
      unlockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      tier: "silver",
    },
  ],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"scanner" | "feed" | "drills" | "leaderboard" | "profile" | "moderation">("scanner");
  const [user, setUser] = useState<UserAuth>(() => {
    const saved = localStorage.getItem("phishguard_user");
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [scanHistory, setScanHistory] = useState<ScanResult[]>(() => {
    const saved = localStorage.getItem("phishguard_history");
    return saved ? JSON.parse(saved) : [];
  });

  const [telemetryStats, setTelemetryStats] = useState<TelemetryStats | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportModalUrl, setReportModalUrl] = useState("");
  const [reportModalBrand, setReportModalBrand] = useState("");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ title: string; subtitle: string } | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("phishguard_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("phishguard_history", JSON.stringify(scanHistory));
  }, [scanHistory]);

  // Fetch telemetry
  const fetchTelemetry = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setTelemetryStats(data);
    } catch (e) {
      console.error("Telemetry fetch failed", e);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update rank title on points milestone
  const calculateRank = (pts: number): string => {
    if (pts < 500) return "Cyber Cadet";
    if (pts < 1500) return "Threat Hunter";
    if (pts < 3000) return "Phish Buster";
    if (pts < 5000) return "Legendary Hunter";
    return "Sentinel Master";
  };

  const awardPoints = (points: number, reason: string) => {
    setUser((prev) => {
      const newPoints = prev.points + points;
      const newRank = calculateRank(newPoints);
      if (newRank !== prev.rankTitle) {
        showNotification(`🎉 Rank Promoted: ${newRank}!`, `You surpassed the milestone with ${newPoints.toLocaleString()} XP!`);
        confetti({
          particleCount: 120,
          spread: 100,
          origin: { y: 0.5 },
        });
      } else {
        showNotification(`+${points} Bounty Points (XP)`, reason);
      }
      return {
        ...prev,
        points: newPoints,
        rankTitle: newRank,
      };
    });
  };

  const showNotification = (title: string, subtitle: string) => {
    setNotification({ title, subtitle });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleScanComplete = (result: ScanResult) => {
    setScanHistory((prev) => [result, ...prev.filter((item) => item.url !== result.url)].slice(0, 50));
    setUser((prev) => ({
      ...prev,
      scansPerformed: prev.scansPerformed + 1,
      points: prev.points + 10,
    }));
  };

  const handleOpenReportModal = (url?: string, brand?: string) => {
    setReportModalUrl(url || "");
    setReportModalBrand(brand || "");
    setIsReportModalOpen(true);
  };

  const handleReportSubmitted = (report: any, points: number) => {
    awardPoints(points, "Threat link submitted to community blacklist feed.");
    setUser((prev) => ({
      ...prev,
      reportsSubmitted: prev.reportsSubmitted + 1,
    }));
  };

  const handleSelectUrlToScan = (url: string) => {
    setActiveTab("scanner");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className="rounded-2xl border border-emerald-500/50 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-xl flex items-center gap-3 text-xs max-w-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-white font-mono text-sm">{notification.title}</div>
              <p className="text-slate-300">{notification.subtitle}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenReportModal={() => handleOpenReportModal()}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === "scanner" && (
          <ScannerView
            onScanComplete={handleScanComplete}
            onOpenReportModalWithUrl={(url, brand) => handleOpenReportModal(url, brand)}
            onNavigateToDrills={() => setActiveTab("drills")}
            telemetryStats={telemetryStats}
          />
        )}

        {activeTab === "feed" && (
          <ThreatFeed
            onOpenReportModal={() => handleOpenReportModal()}
            onSelectUrlToScan={handleSelectUrlToScan}
            onVoteSuccess={() => awardPoints(15, "Accurate community threat validation vote")}
          />
        )}

        {activeTab === "drills" && (
          <DrillAcademy
            onPointsEarned={(pts) => awardPoints(pts, "PhishDrill scenario completed successfully")}
          />
        )}

        {activeTab === "leaderboard" && (
          <LeaderboardView currentUser={user} />
        )}

        {(activeTab === "profile" || activeTab === "moderation") && (
          <SecurityDashboard
            scanHistory={scanHistory}
            onClearHistory={() => setScanHistory([])}
            onSelectUrlToScan={handleSelectUrlToScan}
            user={user}
            onToggle2FA={() => {
              setUser((prev) => ({ ...prev, twoFactorEnabled: !prev.twoFactorEnabled }));
              showNotification(
                user.twoFactorEnabled ? "2FA Disabled" : "2FA Hardware Token Enabled",
                user.twoFactorEnabled ? "Standard credentials active." : "Elevated authentication active."
              );
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-8 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span className="font-bold text-white">PHISHGUARD THREAT DEFENSE</span>
            <span>•</span>
            <span>Zero-Trust Intelligence Engine</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-400 font-mono text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              Gemini 3.7 Threat Reasoning
            </span>
            <span>•</span>
            <span>RFC 3986 Standard Sanitization</span>
            <span>•</span>
            <span>Rate-Limited API</span>
          </div>

          <div className="text-[11px] text-slate-500">
            © {new Date().getFullYear()} PhishGuard Network. Open Threat Intelligence Community.
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        initialUrl={reportModalUrl}
        initialBrand={reportModalBrand}
        onReportSubmitted={handleReportSubmitted}
        reporterUsername={user.username}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
        onUpdateUser={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
      />
    </div>
  );
}
