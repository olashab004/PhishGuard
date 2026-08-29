import React, { useState, useEffect } from "react";
import {
  Terminal,
  ShieldAlert,
  ShieldCheck,
  Award,
  Zap,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Flame,
  Lightbulb
} from "lucide-react";
import { PhishingDrill } from "../types";
import confetti from "canvas-confetti";

interface DrillAcademyProps {
  onPointsEarned: (points: number) => void;
}

export const DrillAcademy: React.FC<DrillAcademyProps> = ({ onPointsEarned }) => {
  const [drills, setDrills] = useState<PhishingDrill[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [completedDrill, setCompletedDrill] = useState(false);

  useEffect(() => {
    fetchDrills();
  }, []);

  const fetchDrills = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/drills");
      const data = await res.json();
      setDrills(data.drills || []);
    } catch (e) {
      console.error("Failed to load drills", e);
    } finally {
      setLoading(false);
    }
  };

  const currentDrill = drills[currentIndex];

  const handleAnswer = (userGuessIsPhishing: boolean) => {
    if (isAnswered || !currentDrill) return;

    setSelectedAnswer(userGuessIsPhishing);
    setIsAnswered(true);

    const isCorrect = userGuessIsPhishing === currentDrill.isPhishing;
    if (isCorrect) {
      const points = currentDrill.pointsReward;
      setScore((prev) => prev + points);
      setStreak((prev) => prev + 1);
      onPointsEarned(points);

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10b981", "#6366f1", "#f59e0b"],
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex < drills.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setShowHint(false);
    } else {
      setCompletedDrill(true);
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.5 },
      });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setShowHint(false);
    setCompletedDrill(false);
    setScore(0);
    setStreak(0);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">
        <Terminal className="h-8 w-8 animate-pulse text-emerald-400 mx-auto mb-2" />
        <p className="text-xs font-mono text-slate-400">Loading simulated threat scenario drills...</p>
      </div>
    );
  }

  if (completedDrill) {
    return (
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/90 p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-6 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 shadow-inner">
          <Award className="h-10 w-10" />
        </div>

        <div className="space-y-2">
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 font-mono border border-emerald-500/30">
            TRAINING COMPLETED
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
            Threat Sentinel Drill Master
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            You completed all real-world phishing detection simulations and honed your domain inspection skills.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <span className="text-xs text-slate-400 block">Total XP Earned</span>
            <span className="text-2xl font-bold font-mono text-amber-300">+{score} XP</span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <span className="text-xs text-slate-400 block">Max Streak</span>
            <span className="text-2xl font-bold font-mono text-emerald-400">{streak} 🔥</span>
          </div>
        </div>

        <button
          onClick={handleRestart}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/30"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Restart Training Session</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Info */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-0.5 text-xs font-semibold text-indigo-300">
            <Terminal className="h-3.5 w-3.5" />
            <span>PhishDrill Academy Training</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            Interactive Threat Identification Drill
          </h1>
          <p className="text-xs text-slate-400">
            Scenario {currentIndex + 1} of {drills.length}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-xl">
            <Flame className="h-4 w-4 text-amber-400 fill-amber-400" />
            <span className="text-xs font-mono font-bold text-amber-300">Streak: {streak}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-xl">
            <Zap className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-mono font-bold text-emerald-300">XP: {score}</span>
          </div>
        </div>
      </div>

      {/* Scenario Card */}
      {currentDrill && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 space-y-6 shadow-xl backdrop-blur-xl">
          {/* Category & Reward Pill */}
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 text-xs font-mono font-semibold text-indigo-300">
              {currentDrill.category} • Difficulty: {currentDrill.difficulty}
            </span>
            <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-mono font-bold text-amber-300">
              +{currentDrill.pointsReward} XP Bounty
            </span>
          </div>

          {/* Scenario Context */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
                Simulated User Scenario
              </span>
              <p className="text-sm font-semibold text-slate-200">{currentDrill.scenario}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800">
              <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Message Sender:</span>
                <span className="text-slate-300 font-mono font-semibold truncate block mt-0.5">
                  {currentDrill.sender}
                </span>
              </div>

              <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Target Destination URL:</span>
                <span className="text-emerald-400 font-mono font-bold break-all block mt-0.5">
                  {currentDrill.url}
                </span>
              </div>
            </div>
          </div>

          {/* Decision Buttons */}
          {!isAnswered ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => handleAnswer(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-rose-500/20 border-2 border-rose-500/40 p-4 text-sm font-bold text-rose-300 hover:bg-rose-500/30 hover:border-rose-400 transition-all font-mono shadow-lg hover:scale-[1.02]"
                  id="drill-flag-phish-btn"
                >
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                  <span>Flag as Phishing Scam 🚨</span>
                </button>

                <button
                  onClick={() => handleAnswer(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 border-2 border-emerald-500/40 p-4 text-sm font-bold text-emerald-300 hover:bg-emerald-500/30 hover:border-emerald-400 transition-all font-mono shadow-lg hover:scale-[1.02]"
                  id="drill-mark-safe-btn"
                >
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <span>Mark as Legitimate Clean URL ✅</span>
                </button>
              </div>

              <div className="text-center">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                  <span>{showHint ? "Hide Inspector Hint" : "Need a security hint?"}</span>
                </button>
                {showHint && (
                  <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    💡 <em>Tip: Inspect the domain hierarchy carefully. Is it the actual root company domain, or an impersonated subdomain / character swap?</em>
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* Result Explanation Card */
            <div className="space-y-4 animate-in fade-in duration-300">
              <div
                className={`rounded-xl border p-5 flex items-start gap-4 ${
                  selectedAnswer === currentDrill.isPhishing
                    ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                    : "border-rose-500/50 bg-rose-950/30 text-rose-300"
                }`}
              >
                {selectedAnswer === currentDrill.isPhishing ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
                )}

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base font-mono">
                      {selectedAnswer === currentDrill.isPhishing
                        ? `Correct! +${currentDrill.pointsReward} XP Earned`
                        : "Incorrect Assessment"}
                    </span>
                    <span className="rounded bg-slate-900/80 px-2 py-0.5 text-xs font-mono text-slate-300 border border-slate-700">
                      Actual Status: {currentDrill.isPhishing ? "MALICIOUS PHISHING" : "LEGITIMATE"}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300">
                    <p className="font-semibold text-white">Threat Indicators & Forensic Analysis:</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {currentDrill.indicators.map((ind, i) => (
                        <li key={i}>{ind}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-all font-mono shadow-lg shadow-emerald-500/20"
                >
                  <span>
                    {currentIndex < drills.length - 1 ? "Next Scenario" : "Finish Drill"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
