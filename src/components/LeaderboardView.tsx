import React, { useState, useEffect } from "react";
import {
  Trophy,
  Award,
  Medal,
  Flame,
  Shield,
  Zap,
  Star,
  CheckCircle2,
  TrendingUp,
  UserCheck,
  Sparkles,
  RefreshCw
} from "lucide-react";
import { Hunter, UserAuth } from "../types";

interface LeaderboardViewProps {
  currentUser: UserAuth;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUser }) => {
  const [hunters, setHunters] = useState<Hunter[]>([]);
  const [loading, setLoading] = useState(true);

  const ALL_BADGES = [
    {
      id: "b1",
      name: "First Blood",
      description: "Submitted your first confirmed phishing link to community feed.",
      tier: "bronze",
      icon: "🩸",
      unlocked: true,
    },
    {
      id: "b2",
      name: "Typosquat Buster",
      description: "Identified 5+ homoglyph or lookalike domain spoofing attempts.",
      tier: "silver",
      icon: "🔍",
      unlocked: true,
    },
    {
      id: "b3",
      name: "Zero-Day Hunter",
      description: "Reported an active phishing domain under 24 hours from registration.",
      tier: "gold",
      icon: "⚡",
      unlocked: currentUser.points >= 1500,
    },
    {
      id: "b4",
      name: "Web3 Guardian",
      description: "Flagged and blacklisted malicious crypto wallet drainers.",
      tier: "gold",
      icon: "🛡️",
      unlocked: currentUser.points >= 2000,
    },
    {
      id: "b5",
      name: "Sentinel Master",
      description: "Achieved 95%+ detection accuracy across 50+ threat submissions.",
      tier: "platinum",
      icon: "👑",
      unlocked: currentUser.points >= 4000,
    },
    {
      id: "b6",
      name: "Phish Tank Veteran",
      description: "Participated in 20+ community review votes to verify threat status.",
      tier: "silver",
      icon: "🎖️",
      unlocked: true,
    },
  ];

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      setHunters(data.leaderboard || []);
    } catch (e) {
      console.error("Failed to load leaderboard", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    if (rank === 2) return "bg-slate-300/20 text-slate-200 border-slate-300/40";
    if (rank === 3) return "bg-amber-700/20 text-amber-500 border-amber-700/40";
    return "bg-slate-800 text-slate-400 border-slate-700";
  };

  // Next rank calculation
  const getNextRank = (pts: number) => {
    if (pts < 500) return { title: "Threat Hunter", needed: 500 - pts, progress: (pts / 500) * 100 };
    if (pts < 1500) return { title: "Phish Buster", needed: 1500 - pts, progress: ((pts - 500) / 1000) * 100 };
    if (pts < 3000) return { title: "Legendary Hunter", needed: 3000 - pts, progress: ((pts - 1500) / 1500) * 100 };
    if (pts < 5000) return { title: "Sentinel Master", needed: 5000 - pts, progress: ((pts - 3000) / 2000) * 100 };
    return { title: "Cyber Warlord (Max Tier)", needed: 0, progress: 100 };
  };

  const nextRank = getNextRank(currentUser.points);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              <span>Global Threat Hunter Leaderboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              Sentinel Ranks & Bounty Hall of Fame
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Earn Bounty Points (XP) and unlock elite badges by reporting new phishing campaigns, voting accurately on community alerts, and training in PhishDrill Academy.
            </p>
          </div>

          <button
            onClick={fetchLeaderboard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all font-mono self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Ranks</span>
          </button>
        </div>
      </div>

      {/* Current User Tier Status Card */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-16 w-16 rounded-2xl ring-2 ring-emerald-400 object-cover"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-mono">{currentUser.username}</h2>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300 font-mono border border-emerald-500/30">
                  {currentUser.rankTitle}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {currentUser.name} • Contributor ID: #{currentUser.id}
              </p>
              <div className="flex items-center gap-3 pt-1 text-xs font-mono">
                <span className="text-amber-300 font-bold flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {currentUser.points.toLocaleString()} Total XP
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400 font-semibold">
                  {currentUser.reportsSubmitted} Reports Logged
                </span>
              </div>
            </div>
          </div>

          {/* Next Rank Progress */}
          <div className="w-full md:w-72 bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Next Tier:</span>
              <span className="text-emerald-300 font-bold font-mono">{nextRank.title}</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, nextRank.progress))}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>{Math.round(nextRank.progress)}% complete</span>
              <span>{nextRank.needed > 0 ? `${nextRank.needed} XP to level up` : "Max Rank"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Hunters Leaderboard & Bounty Badges Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Leaderboard Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base font-mono flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>Top Threat Intelligence Hunters</span>
            </h3>
            <span className="text-xs text-slate-400">Updated every 5 minutes</span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-lg">
            <div className="divide-y divide-slate-800">
              {hunters.map((hunter, index) => {
                const rankNum = index + 1;
                return (
                  <div
                    key={hunter.id}
                    className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition-all hover:bg-slate-800/40 ${
                      hunter.isCurrentUser ? "bg-emerald-500/5 border-l-4 border-l-emerald-500" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Rank Number */}
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold font-mono ${getRankBadgeStyle(
                          rankNum
                        )}`}
                      >
                        {rankNum === 1 ? "🥇" : rankNum === 2 ? "🥈" : rankNum === 3 ? "🥉" : `#${rankNum}`}
                      </div>

                      {/* Hunter Avatar & Info */}
                      <img
                        src={hunter.avatar}
                        alt={hunter.name}
                        className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-700"
                      />

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white font-mono">
                            {hunter.username}
                          </span>
                          {hunter.isCurrentUser && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[10px] text-emerald-300 font-mono font-bold">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>{hunter.rankTitle}</span>
                          <span>•</span>
                          <span className="text-emerald-400">{hunter.verifiedReports} verified alerts</span>
                        </div>
                      </div>
                    </div>

                    {/* Points & Accuracy */}
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-amber-300 flex items-center gap-1 justify-end">
                        <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{hunter.points.toLocaleString()} PTS</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {hunter.accuracyRate}% accuracy
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Badges & Rewards Guide */}
        <div className="space-y-6">
          {/* Badges Collection */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm font-mono flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-400" />
                <span>Hunter Badge Showcase</span>
              </h3>
              <span className="text-xs text-slate-400">
                {ALL_BADGES.filter((b) => b.unlocked).length} / {ALL_BADGES.length} Unlocked
              </span>
            </div>

            <div className="space-y-3">
              {ALL_BADGES.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3 flex items-start gap-3 transition-all ${
                    badge.unlocked
                      ? "border-slate-700 bg-slate-950/80 text-white"
                      : "border-slate-800/50 bg-slate-950/40 text-slate-500 opacity-60"
                  }`}
                >
                  <div className="text-2xl shrink-0 p-1 rounded-lg bg-slate-900 border border-slate-800">
                    {badge.icon}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-slate-200">
                        {badge.name}
                      </span>
                      <span
                        className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded font-mono ${
                          badge.tier === "platinum"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : badge.tier === "gold"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : badge.tier === "silver"
                            ? "bg-slate-400/20 text-slate-300 border border-slate-400/30"
                            : "bg-orange-800/20 text-orange-300 border border-orange-800/30"
                        }`}
                      >
                        {badge.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* XP Rewards Guide */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-3">
            <h3 className="font-bold text-white text-sm font-mono flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>How to Earn Bounty Points (XP)</span>
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span>Submit Suspicious Link</span>
                <strong className="text-emerald-400 font-mono">+100 XP</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span>Threat Verified by Community</span>
                <strong className="text-emerald-400 font-mono">+150 XP</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span>Complete Academy Drill</span>
                <strong className="text-emerald-400 font-mono">+50 XP</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <span>Accurate Community Review Vote</span>
                <strong className="text-emerald-400 font-mono">+15 XP</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
