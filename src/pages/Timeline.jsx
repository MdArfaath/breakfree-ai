import React from 'react';
import { Link } from 'react-router-dom';
import { useRecovery } from '../context/RecoveryContext';
import GlassCard from '../components/GlassCard';
import { Calendar, Flame, Activity, Shield, Sparkles, Smile, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function Timeline() {
  const { checkIns, profile, stats, score } = useRecovery();

  const sortedCheckIns = [...checkIns].sort((a, b) => new Date(b.date) - new Date(a.date));

  // Generate SVG points path for trend chart
  const renderTrendChart = () => {
    if (checkIns.length < 2) {
      return (
        <div className="h-full flex items-center justify-center text-xs text-slate-500 py-10 dark:text-slate-400">
          Not enough check-in history to render trend charts. Write at least two check-ins.
        </div>
      );
    }
    
    // Sort chronological for chart
    const timelineData = [...checkIns]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-7); // Last 7 days

    const chartWidth = 500;
    const chartHeight = 120;
    const padding = 20;

    // Relapse chance points (y ranges from 100 to 0)
    const points = timelineData.map((d, index) => {
      const x = padding + (index * (chartWidth - 2 * padding)) / (timelineData.length - 1);
      const y = padding + ((100 - d.relapseChance) * (chartHeight - 2 * padding)) / 100;
      return { x, y, cap: d.relapseChance, date: d.date };
    });

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <div className="w-full overflow-x-auto select-none pt-4">
        <svg 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
          className="w-full min-w-[400px] h-[150px] overflow-visible"
        >
          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="rgba(0,0,0,0.05)" className="dark:stroke-white/5" strokeDasharray="3" />
          <line x1={padding} y1={chartHeight/2} x2={chartWidth - padding} y2={chartHeight/2} stroke="rgba(0,0,0,0.05)" className="dark:stroke-white/5" strokeDasharray="3" />
          <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="rgba(0,0,0,0.05)" className="dark:stroke-white/5" strokeDasharray="3" />

          {/* Area fill */}
          {points.length > 0 && (
            <path
              d={`${pathData} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`}
              fill="url(#gradient-chart)"
              opacity="0.15"
            />
          )}

          {/* Trend Line */}
          <path
            d={pathData}
            fill="none"
            stroke="url(#gradient-line)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                className="fill-teal-500 stroke-white dark:stroke-[#090e18]"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y - 10}
                className="text-[9px] font-bold fill-slate-500 dark:fill-slate-400"
                textAnchor="middle"
              >
                {p.cap}%
              </text>
            </g>
          ))}

          {/* Gradients definitions */}
          <defs>
            <linearGradient id="gradient-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#4338ca" />
            </linearGradient>
            <linearGradient id="gradient-chart" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        <span className="block text-center text-[10px] text-slate-400 mt-2">AI Relapse Risk Trend (Last 7 Days) — Lower is better</span>
      </div>
    );
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full space-y-6 md:space-y-8 py-4 animate-fade-in">
      {/* HEADER NAV */}
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/40 pb-4">
        <div className="space-y-1">
          <Link to="/dashboard" className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 font-bold mb-1.5">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <h1 className="text-xl md:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="h-6 w-6 text-indigo-500" /> Recovery Journey Timeline
          </h1>
        </div>
      </div>

      {/* TIMELINE OVERVIEW CARDS */}
      <div className="grid grid-cols-3 gap-4">
        <GlassCard className="text-center p-4">
          <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Level Score</span>
          <span className="text-lg md:text-2xl font-black text-indigo-550 block mt-1">{score} XP</span>
        </GlassCard>

        <GlassCard className="text-center p-4">
          <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Streak Clean</span>
          <span className="text-lg md:text-2xl font-black text-orange-550 block mt-1">{stats.currentStreak} Days</span>
        </GlassCard>

        <GlassCard className="text-center p-4">
          <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Relapse Logs</span>
          <span className="text-lg md:text-2xl font-black text-rose-500 block mt-1">{stats.relapsesCount} Slips</span>
        </GlassCard>
      </div>

      {/* TREND CHART */}
      <GlassCard className="space-y-4">
        <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-teal-500" /> Historical Cravings Analysis
        </h2>
        {renderTrendChart()}
      </GlassCard>

      {/* TIMELINE LOG */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-801 dark:text-white">Daily Logs history</h2>
        
        {sortedCheckIns.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-xs text-slate-500">
            No behavioral logs registered yet. Create a daily check-in to begin your timeline.
          </div>
        ) : (
          <div className="space-y-3.5 relative pl-4 border-l border-slate-200 dark:border-slate-800 ml-2">
            {sortedCheckIns.map((item) => (
              <div key={item.id} className="relative space-y-2 p-4 rounded-2xl border border-slate-200 bg-white/40 dark:bg-slate-900/10 dark:border-slate-800">
                <span className={`absolute -left-[21.5px] top-5 h-2 w-2 rounded-full ${
                  item.status === 'success' ? 'bg-teal-500' : 'bg-rose-505'
                } ring-4 ring-white dark:ring-slate-950`} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-750 dark:text-slate-250">
                      {new Date(item.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      item.status === 'success' 
                        ? 'bg-teal-500/10 text-teal-650 dark:text-teal-400' 
                        : 'bg-rose-500/10 text-rose-650 dark:text-rose-455'
                    }`}>
                      {item.status === 'success' ? 'Success' : 'Relapse'}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Recorded at {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 pt-2 text-[11px] border-t border-slate-100 dark:border-slate-800/80">
                  <div>
                    <span className="text-slate-450 uppercase block font-bold text-[9px] mb-0.5">Biometrics</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Mood: {item.mood}/5 • Stress: {item.stress}/5 • Sleep: {item.sleep}/5
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-450 uppercase block font-bold text-[9px] mb-0.5">AI Relapse Risk</span>
                    <p className={`${
                      item.relapseChance < 30 ? 'text-teal-650 dark:text-teal-400' : item.relapseChance < 65 ? 'text-orange-500' : 'text-rose-500'
                    } font-bold`}>
                      {item.relapseChance}% chance ({item.confidence}% confidence)
                    </p>
                  </div>

                  {item.notes && (
                    <div className="sm:col-span-3">
                      <span className="text-slate-450 uppercase block font-bold text-[9px] mb-0.5">Today's Notes</span>
                      <p className="italic text-slate-655 dark:text-slate-350">
                        "{item.notes}"
                      </p>
                    </div>
                  )}

                  {item.reason && (
                    <div className="sm:col-span-3 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl space-y-1">
                      <span className="text-slate-450 uppercase block font-extrabold text-[8px]">Gemini Predictor Explanation:</span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item.reason}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
