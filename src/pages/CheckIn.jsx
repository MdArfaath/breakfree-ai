import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { Brain, Smile, Activity, AlertTriangle, Moon, Battery, CheckSquare, XSquare, MessageSquare, Loader2 } from 'lucide-react';

export default function CheckIn() {
  const { submitCheckIn, loadingCheckIn, errorText } = useRecovery();
  const navigate = useNavigate();

  // Biometrics and Form States
  const [mood, setMood] = useState(3);
  const [stress, setStress] = useState(3);
  const [sleep, setSleep] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [urgeLevel, setUrgeLevel] = useState(5);
  const [status, setStatus] = useState('success'); // 'success' | 'relapse'
  const [timeSpent, setTimeSpent] = useState('0');
  const [notes, setNotes] = useState('');

  const moodLabels = ['Highly Distressed', 'Down/Anxious', 'Neutral', 'Content/Steady', 'Highly Centered'];
  const genericLabels = ['Very Low', 'Low', 'Moderate', 'High', 'Extremely High'];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      mood,
      stress,
      sleep,
      energy,
      urgeLevel,
      status,
      timeSpent: parseInt(timeSpent) || 0,
      notes,
    };

    try {
      await submitCheckIn(payload);
      navigate('/dashboard');
    } catch (err) {
      console.error("Check-in submission failed:", err);
    }
  };

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full space-y-6 py-4 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
          Daily Behavioral Check-in
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Telemetry data assists Gemini in calculating relapse hazards and compiling custom adaptive micro-missions.
        </p>
      </div>

      {loadingCheckIn ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-4 animate-breath">
          <Loader2 className="h-12 w-12 text-teal-500 animate-spin mx-auto" />
          <h3 className="font-bold text-slate-950 dark:text-white">Analyzing Behavioral Parameters</h3>
          <p className="text-xs text-slate-550 dark:text-slate-400 max-w-md mx-auto">
            Gemini is evaluating your mood indices, stress ratios, and urge level telemetry matching triggers to generate tomorrow's missions.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Status - Success or Relapse */}
          <GlassCard className="space-y-4">
            <h2 className="text-lg font-bold text-slate-805 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5 flex items-center gap-2">
              <CheckSquare className="h-4.5 w-4.5 text-teal-600" /> 1. Today's Outcome Status
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStatus('success')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition duration-300 ${
                  status === 'success'
                    ? 'bg-teal-500/10 border-teal-500 text-teal-700 dark:text-teal-400 font-bold scale-[1.02]'
                    : 'bg-white/40 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-white/60 dark:hover:bg-slate-900/60'
                }`}
              >
                <Smile className="h-7 w-7 text-teal-500" />
                <span className="text-sm">I Stayed Strong</span>
                <span className="text-[10px] opacity-75 font-normal">Clean day added</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('relapse')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition duration-300 ${
                  status === 'relapse'
                    ? 'bg-rose-500/10 border-rose-500 text-rose-700 dark:text-rose-455 font-bold scale-[1.02]'
                    : 'bg-white/40 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-white/60 dark:hover:bg-slate-900/60'
                }`}
              >
                <XSquare className="h-7 w-7 text-rose-500" />
                <span className="text-sm">I Had a Slip-up</span>
                <span className="text-[10px] opacity-75 font-normal">Restart/Log relapse</span>
              </button>
            </div>

            {status === 'relapse' && (
              <div className="flex flex-col gap-1.5 pt-2 animate-fade-in">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Approximate habit activity duration (Minutes)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={timeSpent}
                  onChange={(e) => setTimeSpent(e.target.value)}
                  className="glass-input text-rose-600 dark:text-rose-400 border-rose-550/20"
                />
              </div>
            )}
          </GlassCard>

          {/* biometrics sliders */}
          <GlassCard className="space-y-5">
            <h2 className="text-lg font-bold text-slate-805 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5 flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-indigo-500" /> 2. Behavioral Indicators
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Mood */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <Smile className="h-3.5 w-3.5" /> Mood Pattern
                  </span>
                  <span className="text-primary font-medium">{moodLabels[mood - 1]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={mood}
                  onChange={(e) => setMood(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Stress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-yellow-500" /> Mental Stress
                  </span>
                  <span className="text-red-500 font-medium">{genericLabels[stress - 1]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={stress}
                  onChange={(e) => setStress(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Sleep */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <Moon className="h-3.5 w-3.5 text-indigo-500" /> Sleep Quality
                  </span>
                  <span className="text-primary font-medium">{genericLabels[sleep - 1]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={sleep}
                  onChange={(e) => setSleep(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Energy */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <Battery className="h-3.5 w-3.5 text-teal-500" /> Physical Energy
                  </span>
                  <span className="text-teal-600 dark:text-teal-400 font-medium">{genericLabels[energy - 1]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={energy}
                  onChange={(e) => setEnergy(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            {/* Cravings / Urge level */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1">
                  <Brain className="h-3.5 w-3.5 text-indigo-500" /> Current Cravings Intensity
                </span>
                <span className="text-orange-500">{urgeLevel} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={urgeLevel}
                onChange={(e) => setUrgeLevel(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                {urgeLevel <= 3 ? 'Subconscious or faint triggers' : urgeLevel <= 6 ? 'Manageable impulses requiring distraction' : urgeLevel <= 9 ? 'Strong cravings requesting CBT strategies' : 'Intensely close to breaking. Emergency intervention recommended.'}
              </span>
            </div>
          </GlassCard>

          {/* Daily comments */}
          <GlassCard className="space-y-4">
            <h2 className="text-lg font-bold text-slate-805 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5 flex items-center gap-2">
              <MessageSquare className="h-4.5 w-4.5 text-teal-600" /> 3. Daily Notes & Context
            </h2>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                What triggers or events occurred today? (How did you respond?)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Felt heavy stress after work meeting. Re-routed urges to go for a run, but had a hard time in the evening..."
                rows="3"
                className="glass-input resize-none"
              />
            </div>
          </GlassCard>

          {errorText && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-8"
            >
              Submit Check-in
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
