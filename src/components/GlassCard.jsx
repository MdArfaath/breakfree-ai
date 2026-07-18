import React from 'react';

export default function GlassCard({ children, className = '', hoverEffect = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`glass-panel rounded-2xl p-5 md:p-6 transition-all duration-300 ${
        hoverEffect ? 'hover:scale-[1.01] hover:shadow-xl hover:border-slate-350 dark:hover:border-slate-750/70 cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
