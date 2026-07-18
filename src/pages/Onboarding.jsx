import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { Shield, Sparkles, Brain, AlertTriangle, ArrowRight, Loader2, Award, Calendar, CheckSquare, RefreshCw } from 'lucide-react';

export default function Onboarding() {
  const { onboardUser, loadingPlan, errorText, clearError, apiKey, updateApiKey } = useRecovery();
  const navigate = useNavigate();

  // Onboarding wizard steps: 'form' | 'loading' | 'plan'
  const [wizardStep, setWizardStep] = useState('form');
  const [createdPlan, setCreatedPlan] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [habit, setHabit] = useState('Phone addiction');
  const [otherHabit, setOtherHabit] = useState('');
  const [severity, setSeverity] = useState(5);
  const [durationMonths, setDurationMonths] = useState('');
  const [trigger, setTrigger] = useState('Stress');
  const [otherTrigger, setOtherTrigger] = useState('');
  const [reward, setReward] = useState('');

  // API Key modal/input custom fallback for Onboarding
  const [customKey, setCustomKey] = useState('');
  const [showKeyNeeded, setShowKeyNeeded] = useState(false);

  const getSeverityLabel = (val) => {
    if (val <= 3) return 'Mild (occasional, manageable urges)';
    if (val <= 6) return 'Moderate (daily distraction, routine impact)';
    if (val <= 9) return 'Severe (heavy impact, cognitive distortion)';
    return 'Critical (compulsive levels, high distress)';
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!apiKey) {
      setShowKeyNeeded(true);
      return;
    }

    const payload = {
      name,
      age: parseInt(age) || 25,
      habit: habit === 'Other' ? otherHabit : habit,
      severity,
      durationMonths: parseInt(durationMonths) || 12,
      trigger: trigger === 'Other' ? otherTrigger : trigger,
      reward,
    };

    setWizardStep('loading');
    clearError();

    try {
      // Calls Gemini to onboard and create plan
      await onboardUser(payload);
      // Retrieve the saved profile which contains the generated plan
      const savedProfile = JSON.parse(localStorage.getItem('breakfree_profile'));
      setCreatedPlan(savedProfile);
      setWizardStep('plan');
    } catch (err) {
      setWizardStep('form');
      console.error(err);
    }
  };

  const handleSaveCustomKey = (e) => {
    e.preventDefault();
    if (customKey.trim()) {
      updateApiKey(customKey.trim());
      setShowKeyNeeded(false);
    }
  };

  const handleActivate = () => {
    navigate('/dashboard');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full py-4">
      {wizardStep === 'form' && (
        <div className="w-full space-y-6 animate-fade-in">
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white">
              Create Your Recovery Blueprint
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
              Our AI behavioral system constructs personalized neuroplasticity roadmaps based on your specifics.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">
            <GlassCard className="space-y-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5 flex items-center gap-2">
                <Brain className="h-4.5 w-4.5 text-teal-500" /> Core Intake Information
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">First Name or Codename</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John"
                    className="glass-input"
                  />
                </div>

                {/* Age */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">Age</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 28"
                    className="glass-input"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Habit to overcome */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">Habit to overcome</label>
                  <select
                    value={habit}
                    onChange={(e) => setHabit(e.target.value)}
                    className="glass-input appearance-none text-slate-700 dark:text-slate-200"
                  >
                    <option value="Phone addiction">Phone addiction</option>
                    <option value="Gaming">Gaming / Esport addiction</option>
                    <option value="Social media">Social media looping</option>
                    <option value="Smoking">Smoking / Vaping</option>
                    <option value="Pornography">Pornography</option>
                    <option value="Sugar">Refined Sugar / Junk food</option>
                    <option value="Late sleeping">Late sleeping</option>
                    <option value="Other">Other</option>
                  </select>
                  {habit === 'Other' && (
                    <input
                      type="text"
                      required
                      placeholder="Specify your habit..."
                      value={otherHabit}
                      onChange={(e) => setOtherHabit(e.target.value)}
                      className="glass-input mt-2 animate-fade-in"
                    />
                  )}
                </div>

                {/* Duration of habit */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Active Duration (Months)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value)}
                    placeholder="e.g. 18 months"
                    className="glass-input"
                  />
                </div>
              </div>

              {/* Severity slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100">Severity / Urgency Scale</span>
                  <span className="text-teal-650 dark:text-teal-400">{severity} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={severity}
                  onChange={(e) => setSeverity(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {getSeverityLabel(severity)}
                </span>
              </div>
            </GlassCard>

            <GlassCard className="space-y-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5 flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-indigo-500" /> Triggers and Motives
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Biggest Trigger */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">Biggest Trigger</label>
                  <select
                    value={trigger}
                    onChange={(e) => setTrigger(e.target.value)}
                    className="glass-input appearance-none text-slate-700 dark:text-slate-200"
                  >
                    <option value="Stress">Stress / Work pressure</option>
                    <option value="Boredom">Boredom / Lack of engagement</option>
                    <option value="Loneliness">Loneliness / Isolation</option>
                    <option value="Night">Night time / Sleeplessness</option>
                    <option value="Friends">Friends / Social pressure</option>
                    <option value="Work">Work / Fatigue</option>
                    <option value="Other">Other</option>
                  </select>
                  {trigger === 'Other' && (
                    <input
                      type="text"
                      required
                      placeholder="Specify trigger..."
                      value={otherTrigger}
                      onChange={(e) => setOtherTrigger(e.target.value)}
                      className="glass-input mt-2 animate-fade-in"
                    />
                  )}
                </div>

                {/* Rewards / Success Goals */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    The Ultimate Reward After Recovery
                  </label>
                  <input
                    type="text"
                    required
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    placeholder="e.g. Higher mental clarity, better grades, $500 saved"
                    className="glass-input"
                  />
                </div>
              </div>
            </GlassCard>

            {errorText && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 rounded-xl text-xs flex gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorText}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="btn-primary px-8 py-3 w-full md:w-auto shadow-md"
              >
                Assemble My Profile <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 2 LOADING TRANSITION SCREEN */}
      {wizardStep === 'loading' && (
        <div className="w-full text-center space-y-5 py-12 animate-breath max-w-sm">
          <div className="relative flex justify-center">
            <Loader2 className="h-16 w-16 text-teal-500 animate-spin" />
            <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 text-indigo-500" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Gemini Neuro-Analyzer Sparked</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Structuring neurologically sound action roadmaps, formulating CBT cognitive filters, and building localized friction triggers...
            </p>
          </div>
        </div>
      )}

      {/* STEP 3 PLAN RENDER SCREEN */}
      {wizardStep === 'plan' && createdPlan && (
        <div className="w-full space-y-6 animate-slide-up">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-650 dark:text-teal-400 text-xs font-semibold">
              <CheckSquare className="h-3 w-3" /> Plan Successfully Generated
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
              Your Personalized Scientific Plan
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-405">
              Review your customized recovery blueprint from Gemini before activating.
            </p>
          </div>

          <div className="space-y-6">
            {/* Neuro-Profile Summary */}
            <GlassCard className="space-y-4">
              <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 border-b border-slate-205 dark:border-slate-800 pb-2">
                <Brain className="h-4.5 w-4.5 text-teal-500" /> 1. Psychological Analysis
              </h2>
              <p className="text-sm leading-relaxed text-slate-650 dark:text-slate-350">
                {createdPlan.profileSummary}
              </p>
              
              <div className="grid md:grid-cols-2 gap-4 mt-2">
                <div className="p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800">
                  <span className="block text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wide mb-2">
                    Habit Loop Analysis
                  </span>
                  <div className="space-y-2 text-xs">
                    <p><strong>Trigger:</strong> {createdPlan.habitLoop?.trigger || 'Neurological trigger cue'}</p>
                    <p><strong>Routine:</strong> {createdPlan.habitLoop?.routine || 'Routine response'}</p>
                    <p><strong>Reward:</strong> {createdPlan.habitLoop?.reward || 'Neuro-dopamine reward hit'}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/40 border border-slate-250 dark:border-slate-800">
                  <span className="block text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wide mb-2">
                    Key Risk Factors detected
                  </span>
                  <ul className="list-disc pl-4 text-xs space-y-1 text-slate-600 dark:text-slate-450">
                    {createdPlan.riskFactors?.map((val, idx) => (
                      <li key={idx}>{val}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </GlassCard>

            {/* Strategies & Insights */}
            <div className="grid md:grid-cols-2 gap-6">
              <GlassCard className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 border-b border-slate-205 dark:border-slate-805 pb-1.5">
                  <Award className="h-4 w-4 text-indigo-500" /> Habit Rewiring Strategies
                </h3>
                <ul className="space-y-2 text-xs">
                  {createdPlan.strategies?.map((val, idx) => (
                    <li key={idx} className="flex gap-2 p-2 rounded-lg bg-teal-500/5 border border-teal-500/10 text-slate-650 dark:text-slate-350">
                      <span className="font-bold text-teal-650 dark:text-teal-400">{idx + 1}.</span>
                      <span>{val}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>

              <GlassCard className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 border-b border-slate-205 dark:border-slate-805 pb-1.5">
                  <Brain className="h-4 w-4 text-teal-500" /> Behavioral Insights
                </h3>
                <ul className="space-y-2 text-xs">
                  {createdPlan.psychologicalInsights?.map((val, idx) => (
                    <li key={idx} className="flex gap-2 p-2 rounded-lg bg-indigo-550/5 border border-indigo-550/10 text-slate-650 dark:text-slate-350">
                      <span className="font-bold text-indigo-650 dark:text-indigo-400">{idx + 1}.</span>
                      <span>{val}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>

            {/* Estimated recovery roadmap */}
            <GlassCard className="space-y-4">
              <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 border-b border-slate-205 dark:border-slate-800 pb-2">
                <Calendar className="h-4.5 w-4.5 text-indigo-500" /> 2. Recovery Roadmap Timeline
              </h2>
              <div className="space-y-4 relative pl-3.5 border-l-2 border-slate-200 dark:border-slate-800 ml-2">
                {createdPlan.roadmap?.map((phase, idx) => (
                  <div key={idx} className="relative space-y-1">
                    <span className="absolute -left-[20.5px] top-1 h-3 w-3 rounded-full bg-teal-500 ring-4 ring-white dark:ring-slate-950" />
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                      <h4 className="font-bold text-slate-800 dark:text-white">{phase.phase}</h4>
                      <span className="text-[10px] bg-slate-200 dark:bg-slate-805 text-slate-600 dark:text-slate-400 font-semibold px-2 py-0.5 rounded-full self-start sm:self-center shrink-0">
                        {phase.duration}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {phase.focus}
                    </p>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Motivational message & affirmation */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-600/90 to-indigo-650/90 text-white space-y-3.5 shadow-lg">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-350 fill-current" />
                <span className="text-xs uppercase font-extrabold tracking-widest text-teal-350">
                  Daily Motivation
                </span>
              </div>
              <p className="italic text-sm font-medium leading-relaxed">
                "{createdPlan.motivationMessage}"
              </p>
              
              <div className="pt-2.5 border-t border-white/20 text-xs space-y-1 text-teal-100">
                <span className="block font-semibold uppercase tracking-wider text-[10px]">Today's Affirmations</span>
                {createdPlan.affirmations?.map((affirmation, index) => (
                  <p key={index}>• {affirmation}</p>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setWizardStep('form')}
                className="btn-secondary"
                disabled={loadingPlan}
              >
                <RefreshCw className="h-4 w-4" /> Start Over
              </button>
              
              <button
                onClick={handleActivate}
                className="btn-primary px-8"
              >
                Activate Recovery Plan <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL WARNING FOR MISSING API KEY DURING ONBOARDING */}
      {showKeyNeeded && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c111e] rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-2 text-amber-500 mb-4">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">API Key Required</h3>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              We require a Google Gemini API Key to construct a personalized plan. Without it, the AI core cannot evaluate your habit signals. Provide a key now (saved locally in your browser).
            </p>
            
            <form onSubmit={handleSaveCustomKey} className="space-y-4">
              <input
                type="password"
                required
                placeholder="Paste VITE_GEMINI_API_KEY..."
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                className="w-full glass-input"
              />
              
              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowKeyNeeded(false)}
                  className="btn-secondary py-1.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-1.5"
                >
                  Save & Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
