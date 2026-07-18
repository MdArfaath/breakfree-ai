import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { BookOpen, Sparkles, AlertTriangle, ArrowLeft, Loader2, Award, Calendar, Check } from 'lucide-react';

export default function Journal() {
  const { journals, submitJournal, loadingJournal, errorText } = useRecovery();
  const [text, setText] = useState('');
  const [successAnalysis, setSuccessAnalysis] = useState(null);

  const todayString = new Date().toISOString().split('T')[0];
  const todayJournal = journals.find(j => j.date === todayString);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const record = await submitJournal(text);
      setSuccessAnalysis(record);
    } catch (err) {
      console.error(err);
    }
  };

  const activeAnalysis = todayJournal || successAnalysis;

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full space-y-6 py-4 animate-fade-in">
      {/* HEADER NAV BACK */}
      <div className="space-y-1">
        <Link 
          to="/dashboard" 
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-250 font-bold mb-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <h1 className="text-xl md:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-indigo-500" /> Reflection Journal
        </h1>
      </div>

      {loadingJournal ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-4 animate-breath">
          <Loader2 className="h-12 w-12 text-teal-500 animate-spin mx-auto" />
          <h3 className="font-bold text-slate-955 dark:text-white">Reviewing Journal Semantics</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Gemini is scanning today's reflections to diagnose emotional trends, isolate cognitive barriers, and construct next steps.
          </p>
        </div>
      ) : activeAnalysis ? (
        // SHOW COMPLETED ANALYSIS
        <div className="space-y-6 animate-slide-up">
          <React.Fragment>
            <GlassCard className="space-y-3.5 border-l-4 border-l-teal-500">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Journal Entry for {new Date(activeAnalysis.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <span className="text-teal-650 dark:text-teal-400 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Reviewed by AI
                </span>
              </div>
              <p className="text-sm italic text-slate-700 dark:text-slate-300 leading-relaxed font-medium bg-slate-100/30 dark:bg-slate-900/10 p-3 rounded-xl">
                "{activeAnalysis.text}"
              </p>
            </GlassCard>

            {/* AI Output Summary */}
            <GlassCard className="space-y-3">
              <h3 className="font-bold text-xs uppercase text-teal-600 dark:text-teal-400 tracking-wider">
                1. Emotional Balance Summary
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-405 leading-relaxed font-medium">
                {activeAnalysis.summary}
              </p>
            </GlassCard>

            {/* Patterns & Improvements */}
            <div className="grid md:grid-cols-2 gap-6">
              <GlassCard className="space-y-3">
                <h3 className="font-bold text-xs uppercase text-indigo-650 dark:text-indigo-400 tracking-wider">
                  2. Emotional Patterns
                </h3>
                <ul className="space-y-2 text-xs">
                  {activeAnalysis.emotionalPatterns?.map((pat, index) => (
                    <li key={index} className="p-2 rounded-xl bg-indigo-500/5 text-slate-655 dark:text-slate-350 border border-indigo-500/10">
                      • {pat}
                    </li>
                  ))}
                </ul>
              </GlassCard>

              <GlassCard className="space-y-3">
                <h3 className="font-bold text-xs uppercase text-teal-600 dark:text-teal-400 tracking-wider">
                  3. Behavioral Adjustments
                </h3>
                <ul className="space-y-2 text-xs">
                  {activeAnalysis.improvements?.map((imp, index) => (
                    <li key={index} className="p-2 rounded-xl bg-teal-500/5 text-slate-655 dark:text-slate-350 border border-teal-500/10">
                      • {imp}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>

            {/* Tomorrow's Action Plan */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-650 dark:from-teal-700 to-indigo-600 dark:to-indigo-700 text-white space-y-2.5 shadow-md">
              <h3 className="font-extrabold uppercase tracking-wider text-[10px] text-teal-300 flex items-center gap-1">
                <Sparkles className="h-4 w-4 fill-current" /> Tomorrow's Primary Strategy
              </h3>
              <p className="text-sm font-medium leading-relaxed italic">
                "{activeAnalysis.tomorrowPlan}"
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Link
                onClick={() => {
                  setSuccessAnalysis(null);
                  setText('');
                }}
                to="/dashboard"
                className="btn-primary px-8"
              >
                Return to Dashboard
              </Link>
            </div>
          </React.Fragment>
        </div>
      ) : (
        // SHOW INPUT JOURNAL FORM
        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassCard className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Spend 2 minutes writing down your thoughts, emotional states, challenges, or positive triggers from today.
              </label>
              <textarea
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your reflection entry here..."
                rows="8"
                className="glass-input resize-none"
              />
            </div>

            {errorText && (
              <p className="text-xs text-rose-505 font-bold flex items-center gap-1">
                <AlertTriangle className="h-4.5 w-4.5" /> {errorText}
              </p>
            )}

            <div className="flex justify-between items-center pt-2">
              <span className="text-[10px] text-slate-400">Your journals remain fully private, analyzed on-the-fly.</span>
              <button
                type="submit"
                disabled={!text.trim()}
                className="btn-primary px-6"
              >
                Submit Reflection
              </button>
            </div>
          </GlassCard>

          {/* Past entries short overview */}
          {journals.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Past Reflections History</h3>
              <div className="space-y-2">
                {journals.map(j => (
                  <div key={j.id} className="p-3 bg-white/40 dark:bg-slate-900/10 border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-1.5">
                    <div className="flex justify-between font-bold text-slate-550">
                      <span>{new Date(j.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span className="text-teal-650 dark:text-teal-400">Emotional Balance Summary</span>
                    </div>
                    <p className="text-slate-500 line-clamp-1">"{j.text}"</p>
                    <p className="text-slate-600 dark:text-slate-400 pt-1 font-medium">{j.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
