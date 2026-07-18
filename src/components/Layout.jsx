import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import ThemeToggle from './ThemeToggle';
import { Shield, Sparkles, Flame, Key, Settings, RefreshCw, X, AlertTriangle, Check, User } from 'lucide-react';

export default function Layout({ children }) {
  const { profile, score, stats, apiKey, updateApiKey, resetRecovery } = useRecovery();
  const navigate = useNavigate();
  const location = useLocation();
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  const [keySaved, setKeySaved] = useState(false);

  const handleSaveKey = (e) => {
    e.preventDefault();
    updateApiKey(tempKey);
    setKeySaved(true);
    setTimeout(() => {
      setKeySaved(false);
    }, 2000);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset your recovery plan? All streak records, rewards and AI analysis logs will be permanently deleted.")) {
      resetRecovery();
      setShowSettings(false);
      navigate('/');
    }
  };

  const currentLevel = Math.floor(score / 100) + 1;
  const nextLevelProgress = score % 100;

  return (
    <div className="min-h-screen flex flex-col grid-mesh bg-slate-50 dark:bg-[#070b13] transition-colors duration-300">
      {/* API KEY WARNING BANNER */}
      {!apiKey && (
        <div className="bg-amber-600/90 text-white px-4 py-2 text-sm flex items-center justify-between shadow-md z-50">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 animate-bounce" />
            <span><strong>Gemini API Key is missing</strong>. Please configure VITE_GEMINI_API_KEY or save it in the settings panel to enable AI analysis.</span>
          </div>
          <button 
            onClick={() => { setTempKey(""); setShowSettings(true); }}
            className="flex items-center gap-1 bg-white/20 hover:bg-white/35 active:scale-95 px-3 py-1 rounded-lg text-xs font-semibold transition"
          >
            <Key className="h-3 w-3" /> Enter Key
          </button>
        </div>
      )}

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 bg-white/50 dark:bg-slate-950/40 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/40 z-40 transition-colors">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link to={profile ? '/dashboard' : '/'} className="flex items-center gap-2 grupo">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-teal-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition duration-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg leading-tight tracking-tight bg-gradient-to-r from-teal-600 to-indigo-600 dark:from-teal-400 dark:to-indigo-400 bg-clip-text text-transparent">
                BreakFree AI
              </span>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium">Behaviour Change Engine</span>
            </div>
          </Link>

          {/* Nav Items/Stats */}
          <div className="flex items-center gap-3 md:gap-5">
            {profile && (
              <>
                {/* Level Progress */}
                <div className="hidden md:flex items-center gap-2">
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Level {currentLevel}</span>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{score} XP</span>
                  </div>
                  <div className="w-16 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-teal-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${nextLevelProgress}%` }}
                    />
                  </div>
                </div>

                {/* Score badge */}
                <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1 flex items-center gap-1.5 shadow-sm text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-550 dark:text-indigo-400" />
                  <span className="text-slate-700 dark:text-slate-200">{score} pts</span>
                </div>

                {/* Streak count */}
                {stats.currentStreak > 0 && (
                  <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 rounded-xl px-3 py-1 flex items-center gap-1.5 shadow-sm text-xs font-semibold text-orange-600 dark:text-orange-400 animate-pulse-slow">
                    <Flame className="h-3.5 w-3.5 fill-current" />
                    <span>{stats.currentStreak} day streak</span>
                  </div>
                )}
              </>
            )}

            {/* Config & Theme toggles */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => setShowSettings(true)}
                className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900/60 hover:rotate-45 transition-all duration-300 focus:outline-none"
                aria-label="Settings"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8 flex flex-col">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/40 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 BreakFree AI. Small decisions, massive transformation. Built with Material 3.</p>
          <div className="flex gap-4">
            <span className="hover:text-primary transition duration-200 cursor-pointer">Behavioral Science Mode</span>
            <span>•</span>
            <span className="hover:text-primary transition duration-200 cursor-pointer">HIPAA Compliant Privacy</span>
          </div>
        </div>
      </footer>

      {/* SETTINGS DRAWER OVERLAY */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm z-50 flex justify-end transition-opacity duration-300">
          <div className="w-full max-w-md bg-white dark:bg-[#0d121f] h-full p-6 shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 animate-slide-up">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Settings className="h-5 w-5 text-indigo-500" /> Settings Panel
                </h2>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* API Configuration */}
              <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60">
                <h3 className="font-semibold text-sm mb-2 text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Key className="h-4 w-4 text-teal-500" /> Google Gemini API Key
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3.5">
                  To keep your data private, the application runs Gemini AI calls directly on your client. Paste your key below to connect. Keys are saved to LocalStorage.
                </p>
                <form onSubmit={handleSaveKey} className="space-y-3">
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    className="w-full text-xs font-mono glass-input"
                  />
                  <div className="flex justify-end gap-2">
                    {keySaved ? (
                      <span className="text-xs text-teal-600 dark:text-teal-400 flex items-center gap-1">
                        <Check className="h-3 w-3" /> Saved successfully
                      </span>
                    ) : (
                      <button type="submit" className="btn-primary py-1 px-4 text-xs">
                        Save API Key
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Reset Data */}
              {profile && (
                <div className="p-4 rounded-2xl border border-red-200 dark:border-red-950/30 bg-red-50/30 dark:bg-red-950/10">
                  <h3 className="font-semibold text-sm mb-1 text-red-650 dark:text-red-400 flex items-center gap-2">
                    <User className="h-4 w-4" /> Clear Profile & Data
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Restarts the onboarding cycle and wipes your daily history and recovery plan files.
                  </p>
                  <button 
                    onClick={handleReset}
                    className="btn-accent py-1.5 px-4 text-xs w-full bg-gradient-to-r from-red-600 to-rose-600"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Wipe Reset App
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 text-center">
              <span className="text-[10px] text-slate-400 dark:text-slate-500">BreakFree AI v1.0.0 • Production Build</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
