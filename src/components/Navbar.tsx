import React from "react";
import { Shield, ShieldAlert, Trophy, Award, Radio, Terminal, PlusCircle, CheckCircle2, UserCheck, Flame } from "lucide-react";
import { UserAuth } from "../types";

interface NavbarProps {
  activeTab: "scanner" | "feed" | "drills" | "leaderboard" | "profile" | "moderation";
  setActiveTab: (tab: "scanner" | "feed" | "drills" | "leaderboard" | "profile" | "moderation") => void;
  user: UserAuth;
  onOpenReportModal: () => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenReportModal,
  onOpenAuthModal,
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("scanner")}
            className="flex items-center gap-2.5 text-left group"
            id="brand-logo-btn"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)] group-hover:border-emerald-400 group-hover:scale-105 transition-all">
              <Shield className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white font-mono">
                  PHISH<span className="text-emerald-400">GUARD</span>
                </span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 font-mono border border-emerald-500/30">
                  REAL-TIME v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                AI Threat Intelligence & Crowdsourced Defense
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-900/90 p-1 border border-slate-800 text-sm font-medium">
          <button
            id="nav-scanner-tab"
            onClick={() => setActiveTab("scanner")}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-all ${
              activeTab === "scanner"
                ? "bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>URL Scanner</span>
          </button>

          <button
            id="nav-feed-tab"
            onClick={() => setActiveTab("feed")}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-all ${
              activeTab === "feed"
                ? "bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Radio className="h-4 w-4 text-rose-400 animate-pulse" />
            <span>Threat Feed</span>
          </button>

          <button
            id="nav-drills-tab"
            onClick={() => setActiveTab("drills")}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-all ${
              activeTab === "drills"
                ? "bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Terminal className="h-4 w-4" />
            <span>PhishDrill Academy</span>
          </button>

          <button
            id="nav-leaderboard-tab"
            onClick={() => setActiveTab("leaderboard")}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-all ${
              activeTab === "leaderboard"
                ? "bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Leaderboard</span>
          </button>

          <button
            id="nav-profile-tab"
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-all ${
              activeTab === "profile"
                ? "bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Ops & History</span>
          </button>
        </nav>

        {/* Right CTA / User Badges */}
        <div className="flex items-center gap-3">
          <button
            id="btn-quick-report"
            onClick={onOpenReportModal}
            className="hidden sm:flex items-center gap-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 hover:border-rose-400 transition-all shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Report Threat (+100 XP)</span>
          </button>

          {/* User Profile Pill */}
          <button
            id="user-profile-header-btn"
            onClick={onOpenAuthModal}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 py-1 px-2.5 hover:border-slate-700 transition-all"
          >
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-emerald-400"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-2 w-2 rounded-full bg-emerald-400"></span>
            </div>
            <div className="text-left hidden lg:block">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-200">{user.username}</span>
                <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-mono text-amber-300 border border-amber-500/30">
                  {user.rankTitle}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
                <Flame className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                <span>{user.points.toLocaleString()} PTS</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="flex md:hidden overflow-x-auto border-t border-slate-800/80 px-2 py-1.5 gap-1 bg-slate-950 text-xs">
        <button
          onClick={() => setActiveTab("scanner")}
          className={`flex-1 min-w-[70px] py-1 px-2 text-center rounded ${
            activeTab === "scanner" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
          }`}
        >
          Scan
        </button>
        <button
          onClick={() => setActiveTab("feed")}
          className={`flex-1 min-w-[70px] py-1 px-2 text-center rounded ${
            activeTab === "feed" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
          }`}
        >
          Threats
        </button>
        <button
          onClick={() => setActiveTab("drills")}
          className={`flex-1 min-w-[70px] py-1 px-2 text-center rounded ${
            activeTab === "drills" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
          }`}
        >
          Drills
        </button>
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`flex-1 min-w-[70px] py-1 px-2 text-center rounded ${
            activeTab === "leaderboard" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
          }`}
        >
          Hunters
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex-1 min-w-[70px] py-1 px-2 text-center rounded ${
            activeTab === "profile" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
          }`}
        >
          Ops
        </button>
      </div>
    </header>
  );
};
