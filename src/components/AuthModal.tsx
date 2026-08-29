import React, { useState } from "react";
import { X, User, KeyRound, Shield, Award, CheckCircle2, Lock, Flame } from "lucide-react";
import { UserAuth } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAuth;
  onUpdateUser: (updated: Partial<UserAuth>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
}) => {
  const [usernameInput, setUsernameInput] = useState(user.username);
  const [emailInput, setEmailInput] = useState(user.email);
  const [roleInput, setRoleInput] = useState(user.role);
  const [is2FAEnabled, setIs2FAEnabled] = useState(user.twoFactorEnabled);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      username: usernameInput,
      email: emailInput,
      role: roleInput as any,
      twoFactorEnabled: is2FAEnabled,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Profile Card Header */}
        <div className="flex items-center gap-4">
          <img
            src={user.avatar}
            alt={user.name}
            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-emerald-400"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white font-mono">{user.username}</h3>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-500/30">
                {user.rankTitle}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-mono mt-0.5">
              <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{user.points.toLocaleString()} Total Bounty XP</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Role: {user.role.toUpperCase()}</div>
          </div>
        </div>

        {/* Form Settings */}
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              Hunter Handle (Username)
            </label>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              SecOps Email
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1 font-mono">
              Access Role & Privileges
            </label>
            <select
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value as any)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
            >
              <option value="hunter">Threat Hunter (Standard)</option>
              <option value="moderator">Community Moderator (Verify & Review)</option>
              <option value="admin">SecOps Admin (Elevated Threat Controls)</option>
            </select>
          </div>

          {/* 2FA Toggle */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-slate-200 font-semibold font-mono flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                <span>2FA TOTP Protection</span>
              </div>
              <span className="text-[10px] text-slate-400">
                {is2FAEnabled ? "Enabled (Secure Hardware Token)" : "Disabled"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIs2FAEnabled(!is2FAEnabled)}
              className={`rounded-lg px-3 py-1 text-xs font-mono font-bold transition-all border ${
                is2FAEnabled
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              {is2FAEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {savedSuccess && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-300 font-mono flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Profile credentials and preferences updated!</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              Close
            </button>

            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 font-mono shadow-md shadow-emerald-500/20"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
