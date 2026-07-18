import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useRecovery } from '../context/RecoveryContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useRecovery();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900/60 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-teal-400" />
      ) : (
        <Moon className="h-5 w-5 text-indigo-650" />
      )}
    </button>
  );
}
