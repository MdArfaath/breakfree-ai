import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { Shield, Sparkles, Brain, Flame, Activity, ArrowRight, Zap, Target } from 'lucide-react';

export default function LandingPage() {
  const { profile } = useRecovery();
  const navigate = useNavigate();

  const handleStart = () => {
    if (profile) {
      navigate('/dashboard');
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-6 md:py-12">
      {/* HERO SECTION */}
      <div className="text-center max-w-4xl mx-auto space-y-6 mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-650 dark:text-teal-400 text-xs font-semibold border border-teal-550/20">
          <Sparkles className="h-3 w-3" /> Cognitive Behavioral Coach
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          Overcome harmful habits with{' '}
          <span className="bg-gradient-to-r from-teal-500 to-indigo-500 bg-clip-text text-transparent">
            AI-Driven Science
          </span>
        </h1>
        
        <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          BreakFree AI maps your triggers, predicts neurological cravings, and intervenes before you relapse. 
          <span className="block font-medium text-slate-800 dark:text-slate-205 mt-2">"Small decisions. Massive transformation."</span>
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <button 
            onClick={handleStart}
            className="btn-primary w-full sm:w-auto px-8 py-3 text-base shadow-lg shadow-teal-500/15"
          >
            {profile ? 'Go to Recovery Panel' : 'Build Recovery Plan'} <ArrowRight className="h-5 w-5" />
          </button>
          
          <a 
            href="#science"
            className="btn-secondary w-full sm:w-auto px-8 py-3 text-base"
          >
            How it Works
          </a>
        </div>
      </div>

      {/* CORE FEATURES */}
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl w-full mb-16 px-2">
        <GlassCard hoverEffect className="space-y-4">
          <div className="h-10 w-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-650 dark:text-teal-400">
            <Brain className="h-5.5 w-5.5" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">AI Relapse Prediction</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Telemetry evaluates daily energy, mood, and sleep indicators to predict relapse chances and identify high-risk periods.
          </p>
        </GlassCard>

        <GlassCard hoverEffect className="space-y-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-650 dark:text-indigo-400">
            <Target className="h-5.5 w-5.5" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">AI Micro Missions</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Replaces harmful cues with custom 2-5 minute active missions that disrupt automatic neuropathways in real-time.
          </p>
        </GlassCard>

        <GlassCard hoverEffect className="space-y-4">
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-650 dark:text-rose-400">
            <Zap className="h-5.5 w-5.5" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Emergency Ride-Out</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Struggling under heavy urges? Click the emergency button for raw Gemini CBT rescue coaching and countdown distress pacer.
          </p>
        </GlassCard>
      </div>

      {/* BEHAVIORAL SCIENCE DEEP DIVE */}
      <section id="science" className="w-full max-w-5xl py-8 border-t border-slate-200/80 dark:border-slate-800/40">
        <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-white mb-8">
          The Cognitive Behavioral Framework
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="h-6 w-6 mt-1 flex items-center justify-center rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 shrink-0">
                <Activity className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-white">Disrupt the Cue-Routine Reward Loop</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Habits trigger subconscious routines to secure quick neurochemical dopamine hits. Micro-missions place active friction in front of routine channels, rewiring neural pathways.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="h-6 w-6 mt-1 flex items-center justify-center rounded-full bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 shrink-0">
                <Flame className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-white">Urge Surfing Strategy</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Urges are waves that spike and subside. AI emergency grounding helps you stay steady long enough for neurotransmitter spikes to recede.
                </p>
              </div>
            </div>
          </div>

          <GlassCard className="bg-[#0f172a]/5 dark:bg-[#070b13]/5 flex items-center justify-center min-h-[200px] border-dashed border-2">
            <div className="text-center space-y-2">
              <div className="text-indigo-500 font-mono font-bold text-3xl">Mind Over Impulse</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                "Neuroplasticity is our ally. By delaying gratification by five minutes, we change our neurochemistry permanently."
              </p>
            </div>
          </GlassCard>
        </div>
      </section>
    </div>
  );
}
