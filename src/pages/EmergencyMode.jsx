import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import { getEmergencyIntervention } from '../services/gemini';
import GlassCard from '../components/GlassCard';
import { Shield, Zap, AlertTriangle, Play, HelpCircle, Loader2, ArrowLeft, Award, Sparkles } from 'lucide-react';

export default function EmergencyMode() {
  const { profile, score, submitCheckIn, checkIns } = useRecovery();
  const navigate = useNavigate();

  // Screen state transitions: 'input' | 'loading' | 'rescue' | 'success'
  const [stage, setStage] = useState('input');
  const [note, setNote] = useState('');
  const [errorLocal, setErrorLocal] = useState('');
  const [rescuePlan, setRescuePlan] = useState(null);
  const [loading, setLoading] = useState(false);

  // Challenge timer state
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);
  const [timerPhase, setTimerPhase] = useState('Inhale'); // Inhale, Hold, Exhale, Hold
  const timerIntervalRef = useRef(null);

  // Setup sample emergency trigger if context is empty
  useEffect(() => {
    if (!profile) {
      navigate('/onboarding');
    }
  }, [profile, navigate]);

  const handleRescueRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorLocal('');

    try {
      const plan = await getEmergencyIntervention(profile, note);
      setRescuePlan(plan);
      setTimeLeft(plan.countdownSeconds || 90);
      setStage('rescue');
    } catch (err) {
      setErrorLocal(err.message || "Failed to load active rescue support from Gemini.");
    } finally {
      setLoading(false);
    }
  };

  // Timer & Breathing Pacer Loop
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsTimerRunning(false);
            setStage('success');
            // Give XP rewards directly using localStorage mutation or Context sync
            // Let's perform a dummy checkin record for Today to mark success and award points
            awardEmergencyXP();
            return 0;
          }

          // Breathing phase triggers every 4 seconds (Box breathing)
          const cycleSec = prev % 16;
          if (cycleSec > 12) setTimerPhase('Inhale');
          else if (cycleSec > 8) setTimerPhase('Hold (Fill lungs)');
          else if (cycleSec > 4) setTimerPhase('Exhale');
          else setTimerPhase('Hold (Empty)');

          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }

    return () => clearInterval(timerIntervalRef.current);
  }, [isTimerRunning, timeLeft]);

  const awardEmergencyXP = () => {
    // Save emergency win points by injecting points to the profile's local storage score,
    // Or let's trigger a success check-in for today if not already existed.
    // If not checked in, we automatically submit a check-in logs. 
    try {
      const savedCheckins = JSON.parse(localStorage.getItem('breakfree_checkins') || '[]');
      const todayString = new Date().toISOString().split('T')[0];
      const hasToday = savedCheckins.some(c => c.date === todayString);

      if (!hasToday) {
        // Automatically save a checks representing stay strong
        const autoCheck = {
          id: `c_emergency_${Date.now()}`,
          date: todayString,
          createdAt: new Date().toISOString(),
          mood: 4,
          stress: 2,
          sleep: 4,
          energy: 4,
          urgeLevel: 2,
          status: 'success',
          timeSpent: 0,
          notes: `Survived emergency urge wave! Note: ${note}`,
          relapseChance: 12,
          confidence: 85,
          reason: "Successfully rode out the emergency urge wave with box breathing.",
          highRiskPeriod: "Urge ridden today",
          suggestedIntervention: "Urge survived"
        };
        savedCheckins.push(autoCheck);
        localStorage.setItem('breakfree_checkins', JSON.stringify(savedCheckins));

        // Add a bonus mission forSurviving Urge
        const savedMissions = JSON.parse(localStorage.getItem('breakfree_missions') || '[]');
        savedMissions.push({
          id: `m_emergency_${Date.now()}`,
          date: todayString,
          title: "Surviving Cravings Wave",
          description: "Rode out a high-craving moment using emergency box-breathing",
          category: "Mindfulness",
          completed: true,
          completedAt: new Date().toISOString()
        });
        localStorage.setItem('breakfree_missions', JSON.stringify(savedMissions));

        // Reload window to sync score
        window.dispatchEvent(new Event('storage'));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartTimer = () => {
    setIsTimerRunning(true);
  };

  const handleBypass = () => {
    navigate('/dashboard');
  };

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full space-y-6 py-4">
      {/* HEADER NAV BACK */}
      <button
        onClick={handleBypass}
        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-250 font-semibold"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </button>

      {stage === 'input' && (
        <div className="space-y-6 animate-fade-in">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-red-650 dark:text-red-500 flex items-center justify-center gap-2">
              <Zap className="h-6 w-6 animate-pulse" /> Emergency Intervener
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              You are experiencing a wave of cravings. CBT studies show that waves peak and break within 5 minutes. Tell us what's happening so Gemini can guide you.
            </p>
          </div>

          <form onSubmit={handleRescueRequest}>
            <GlassCard className="space-y-4 border-red-500/20 bg-rose-500/[0.02]">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Briefly write down what is triggering your urge right now (Optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Bored at night, my hand went to the phone automatically..."
                  rows="4"
                  className="glass-input border-red-500/10 focus:border-red-550 focus:ring-red-550"
                />
              </div>

              {errorLocal && (
                <p className="text-xs text-rose-500 font-semibold flex items-center gap-1">
                  <AlertTriangle className="h-4.5 w-4.5" /> {errorLocal}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-accent py-3.5 bg-gradient-to-r from-red-600 to-rose-600 shadow-lg text-sm select-none font-bold"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4.5 w-4.5 animate-spin" /> Preparing Emergency Grounding...
                  </span>
                ) : (
                  "Deploy AI Cue Interception"
                )}
              </button>
            </GlassCard>
          </form>
        </div>
      )}

      {stage === 'rescue' && rescuePlan && (
        <div className="space-y-6 animate-slide-up">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
              Crave Wave Grounding
            </h1>
            <p className="text-xs text-slate-505 dark:text-slate-405">
              Read carefully, then complete the box breathing timer challenge.
            </p>
          </div>

          {/* Rescue insights */}
          <GlassCard className="space-y-4 border-l-4 border-l-red-550">
            <h3 className="text-sm font-bold text-red-600 dark:text-red-400 uppercase tracking-widest text-[10px]">
              AI Therapist Grounding Note
            </h3>
            <p className="text-sm italic text-slate-655 dark:text-slate-350 leading-relaxed font-semibold">
              "{rescuePlan.response}"
            </p>
          </GlassCard>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Grounding Exercise */}
            <GlassCard className="space-y-3">
              <h4 className="font-bold text-sm text-slate-800 dark:text-white border-b border-slate-205 dark:border-slate-805 pb-1.5">
                Physical Grounding Task
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {rescuePlan.groundingExercise}
              </p>
            </GlassCard>

            {/* Friction detour */}
            <GlassCard className="space-y-3">
              <h4 className="font-bold text-sm text-slate-800 dark:text-white border-b border-slate-205 dark:border-slate-805 pb-1.5">
                Friction Action Detour
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {rescuePlan.alternativeAction}
              </p>
            </GlassCard>
          </div>

          {/* TIMER CHALLENGE */}
          <GlassCard className="text-center py-8 space-y-6 flex flex-col items-center">
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-indigo-500">
                {rescuePlan.countdownTitle || "Ride-Out Challenge"}
              </h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                Box breathing: Inhale 4s, Hold 4s, Exhale 4s, Hold 4s.
              </p>
            </div>

            {/* Circular breathing pacer */}
            <div className="relative h-40 w-40 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full bg-teal-500/10 border-4 border-teal-505/20 transition-all duration-1000 ${isTimerRunning ? 'animate-breath' : ''
                  }`}
              />
              <div className="text-center z-10 space-y-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white block">
                  {timeLeft}s
                </span>
                {isTimerRunning && (
                  <span className="text-[10px] uppercase tracking-wider text-teal-650 dark:text-teal-400 font-extrabold block max-w-[100px] mx-auto leading-tight">
                    {timerPhase}
                  </span>
                )}
              </div>
            </div>

            {!isTimerRunning && (
              <button
                onClick={handleStartTimer}
                className="btn-primary px-8 flex items-center gap-2 text-xs font-bold"
              >
                <Play className="h-4 w-4" /> Start Wave Ride Timer
              </button>
            )}
          </GlassCard>
        </div>
      )}

      {stage === 'success' && (
        <div className="space-y-6 text-center py-10 animate-fade-in">
          <div className="h-16 w-16 bg-teal-500/10 border-2 border-teal-500 rounded-full flex items-center justify-center mx-auto text-teal-555">
            <Award className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2">
              Wave Surviving Cleared <Sparkles className="h-5 w-5 text-indigo-500" />
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Congratulations! Cravings are neural spikes that dissolve over time. By box breathing for 90 seconds, you re-regulated your central nervous system.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-550/10 text-teal-650 dark:text-teal-400 text-xs font-extrabold">
              +15 XP Earned • Daily Recovery Confirmed
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={() => {
                // Hard reload to refresh recovery context score state
                window.location.href = '/dashboard';
              }}
              className="btn-primary px-8"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
