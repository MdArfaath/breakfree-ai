import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { Shield, Sparkles, Flame, Brain, Zap, Plus, BookOpen, AlertTriangle, CheckCircle, Circle, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const { profile, checkIns, missions, toggleMission, stats, score } = useRecovery();
  const navigate = useNavigate();

  // Check if onboarding is done. If not, redirect or show onboard prompt
  if (!profile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12">
        <AlertTriangle className="h-12 w-12 text-teal-650 animate-bounce" />
        <h2 className="text-xl font-bold dark:text-white">Plan Not Activated</h2>
        <p className="text-sm text-slate-500 max-w-sm">Please build your recovery plan via onboarding first to access this dashboard.</p>
        <Link to="/onboarding" className="btn-primary">Create Plan Now</Link>
      </div>
    );
  }

  // Check if today has a checkin
  const todayStr = new Date().toISOString().split('T')[0];
  const todayCheckIn = checkIns.find(c => c.date === todayStr);
  const todayMissions = missions.filter(m => m.date === todayStr);

  // Calculate stats
  const totalDays = checkIns.length;
  const currentRisk = todayCheckIn ? todayCheckIn.relapseChance : null;
  const riskConfidence = todayCheckIn ? todayCheckIn.confidence : null;

  // Get color for relapse risk
  const getRiskColor = (risk) => {
    if (risk === null) return 'text-slate-400';
    if (risk < 30) return 'text-teal-500';
    if (risk < 65) return 'text-orange-500';
    return 'text-rose-500';
  };

  const getRiskBg = (risk) => {
    if (risk === null) return 'bg-slate-500/10 border-slate-500/20';
    if (risk < 30) return 'bg-teal-500/10 border-teal-500/20';
    if (risk < 65) return 'bg-orange-500/10 border-orange-500/20';
    return 'bg-rose-500/10 border-rose-550/20';
  };

  const getUrgetButtonColor = () => {
    return 'btn-accent hover:from-rose-500 hover:to-pink-500 py-3.5 bg-gradient-to-r from-red-650 to-rose-600 shadow-lg shadow-rose-550/20';
  };

  return (
    <div className="flex-1 space-y-6 md:space-y-8 animate-fade-in max-w-6xl w-full mx-auto">
      {/* QUICK STATUS HEADER banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            Welcome back, {profile.name} <Sparkles className="h-5 w-5 text-indigo-500" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Overcoming: <span className="font-semibold text-teal-600 dark:text-teal-400">{profile.habit}</span> • Reward Goal: <span className="font-semibold text-indigo-650 dark:text-indigo-400">{profile.reward}</span>
          </p>
        </div>

        <div className="flex gap-2.5 w-full md:w-auto h-11">
          <Link to="/emergency" className={`${getUrgetButtonColor()} shrink-0 px-4 md:px-6`}>
            <Zap className="h-4.5 w-4.5 animate-pulse" /> Emergency Mode
          </Link>
          
          {!todayCheckIn ? (
            <Link to="/check-in" className="btn-primary flex-1 md:flex-initial px-6">
              <Plus className="h-4.5 w-4.5" /> Daily Check-In
            </Link>
          ) : (
            <Link to="/journal" className="btn-secondary flex-1 md:flex-initial px-5">
              <BookOpen className="h-4 w-4" /> Reflections Journal
            </Link>
          )}
        </div>
      </div>

      {/* DASHBOARD GRID */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* RELAPSE RISK PREDICTOR GAUGE */}
        <GlassCard className="md:col-span-2 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-805 dark:text-white flex items-center gap-2 border-b border-slate-205 dark:border-slate-800 pb-2.5">
              <Brain className="h-4.5 w-4.5 text-teal-500" /> AI Relapse Predictor
            </h2>
            
            {todayCheckIn ? (
              <div className="grid sm:grid-cols-2 gap-6 items-center pt-4">
                
                {/* Circular Gauge */}
                <div className="flex flex-col items-center justify-center p-4 rounded-full relative">
                  <div className="relative h-32 w-32 flex items-center justify-center">
                    <svg className="absolute inset-0 h-full w-full -rotate-90">
                      <circle 
                        cx="64" cy="64" r="54" 
                        fill="transparent" 
                        stroke="rgba(0, 0, 0, 0.05)" 
                        className="dark:stroke-white/5" 
                        strokeWidth="8"
                      />
                      <circle 
                        cx="64" cy="64" r="54" 
                        fill="transparent" 
                        className={`transition-all duration-1000 ${
                          currentRisk < 30 ? 'stroke-teal-500' : currentRisk < 65 ? 'stroke-orange-500' : 'stroke-rose-500'
                        }`} 
                        strokeWidth="8"
                        strokeDasharray={2 * Math.PI * 54}
                        strokeDashoffset={(2 * Math.PI * 54) * (1 - currentRisk / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="text-center">
                      <span className={`text-3xl font-extrabold block ${getRiskColor(currentRisk)}`}>
                        {currentRisk}%
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase font-bold tracking-wide">
                        Relapse Risk
                      </span>
                    </div>
                  </div>
                  <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium">Confidence: {riskConfidence}% • Gemini AI</span>
                </div>

                {/* Predictor summary context */}
                <div className="space-y-3.5">
                  <div className={`p-4 rounded-xl border ${getRiskBg(currentRisk)} space-y-2`}>
                    <span className="text-xs uppercase font-extrabold tracking-wider block text-slate-650 dark:text-slate-350">Prediction Insight</span>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">"{todayCheckIn.reason}"</p>
                  </div>
                  
                  {todayCheckIn.highRiskPeriod && (
                    <div className="text-xs">
                      <span className="block font-semibold text-slate-700 dark:text-slate-300">High Risk Period:</span>
                      <span className="text-slate-500 dark:text-slate-400">{todayCheckIn.highRiskPeriod}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 space-y-4">
                <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-205">No Checklist Data Logged Today</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  We require your daily checks to structure relapse analysis and custom micro-missions. Please check in now.
                </p>
                <Link to="/check-in" className="btn-primary py-1.5 px-6 inline-flex text-xs">
                  Begin Daily Check-In
                </Link>
              </div>
            )}
          </div>

          {todayCheckIn && todayCheckIn.suggestedIntervention && (
            <div className="p-3 bg-teal-500/5 dark:bg-teal-555/5 border border-teal-500/10 rounded-xl text-xs flex gap-2">
              <Shield className="h-4 w-4 shrink-0 text-teal-500" />
              <div>
                <span className="font-semibold text-teal-650 dark:text-teal-400 block mb-0.5">Urgent Recommendation:</span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{todayCheckIn.suggestedIntervention}</p>
              </div>
            </div>
          )}
        </GlassCard>

        {/* QUICK STATS */}
        <div className="grid grid-cols-2 md:grid-cols-1 gap-6">
          <GlassCard className="flex flex-col justify-between">
            <h3 className="text-xs uppercase font-extrabold text-slate-450 tracking-wider">Current Streak</h3>
            <div className="py-2.5 flex items-baseline gap-2">
              <span className="text-4xl md:text-5xl font-black text-orange-500 flex items-center gap-1">
                {stats.currentStreak}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Days clean</span>
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
              Total Logs: {totalDays} days
            </div>
          </GlassCard>

          <GlassCard className="flex flex-col justify-between">
            <h3 className="text-xs uppercase font-extrabold text-slate-450 tracking-wider">Level Progress</h3>
            <div className="py-2.5">
              <span className="text-3xl font-black text-teal-500">
                Level {Math.floor(score / 100) + 1}
              </span>
              <span className="block text-[10px] text-slate-455 dark:text-slate-400 mt-1 font-semibold">{score} Total XP</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-teal-500 to-indigo-500 h-full rounded-full" 
                style={{ width: `${score % 100}%` }}
              />
            </div>
          </GlassCard>
        </div>
      </div>

      {/* PERSONALIZED MICRO-MISSIONS */}
      <div className="grid md:grid-cols-3 gap-6">
        <GlassCard className="md:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-205 dark:border-slate-808 pb-2.5">
            <h2 className="text-base font-bold text-slate-805 dark:text-white flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-indigo-500" /> AI Micro Missions
            </h2>
            {todayCheckIn && (
              <span className="text-[10px] bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full">
                {todayMissions.filter(m => m.completed).length} / 3 Complete
              </span>
            )}
          </div>

          {!todayCheckIn ? (
            <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
              Missions are personalized daily based on check-in biometrics. Fill out today's check-in to load missions.
            </div>
          ) : (
            <div className="space-y-3">
              {todayMissions.map((m) => (
                <div 
                  key={m.id}
                  onClick={() => toggleMission(m.id)}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition duration-200 ${
                    m.completed 
                      ? 'bg-slate-100/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-65'
                      : 'bg-white dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-550/50'
                  }`}
                >
                  <button className="mt-0.5 shrink-0 text-indigo-500 focus:outline-none">
                    {m.completed ? (
                      <CheckCircle className="h-5 w-5 text-teal-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="space-y-1 select-none">
                    <span className="inline-block text-[10px] bg-slate-200 dark:bg-slate-800 uppercase px-1.5 py-0.5 text-slate-600 dark:text-slate-400 font-extrabold rounded">
                      {m.category}
                    </span>
                    <h4 className={`text-xs font-bold text-slate-800 dark:text-white ${m.completed ? 'line-through' : ''}`}>
                      {m.title}
                    </h4>
                    <p className={`text-xs text-slate-500 dark:text-slate-400 leading-relaxed ${m.completed ? 'line-through' : ''}`}>
                      {m.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* AI RECOVERY MOTIVATION & TIMELINE CHEATS */}
        <GlassCard className="flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-805 dark:text-white border-b border-slate-205 dark:border-slate-800 pb-2.5">
              <Zap className="h-4.5 w-4.5 text-yellow-550" /> System Strategy
            </h2>
            <div className="pt-2 text-xs space-y-3">
              <div className="p-3 bg-indigo-550/5 border border-indigo-550/10 rounded-xl">
                <span className="block font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest text-[9px] mb-1">
                  Active Affirmation
                </span>
                <p className="italic text-slate-655 dark:text-slate-350">
                  {profile.affirmations?.[0] || '"I take control of my actions, one step at a time."'}
                </p>
              </div>

              <div>
                <span className="block font-semibold text-slate-700 dark:text-slate-300">Phase Objectives:</span>
                <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400 leading-relaxed">
                  {profile.roadmap?.[0]?.phase}: {profile.roadmap?.[0]?.focus}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
            <Link 
              to="/timeline" 
              className="text-xs text-indigo-500 font-bold hover:text-indigo-600 flex items-center justify-between group"
            >
              <span>Explore My Full Timeline</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
