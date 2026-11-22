import React from 'react';

interface ScholarSetuLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  theme?: 'light' | 'dark';
  animated?: boolean;
  className?: string;
}

export const ScholarSetuLogo: React.FC<ScholarSetuLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  theme = 'light',
  animated = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-sm',
  };

  const textColor = theme === 'dark' ? 'text-white' : 'text-[#172746]';
  const subtitleColor = theme === 'dark' ? 'text-slate-300' : 'text-[#485c96]';

  return (
    <div className={`flex items-center space-x-3 select-none group ${className}`}>
      {/* Arctic Aurora Emblem with Parabolic Bridge & AI Sparkle */}
      <div
        className={`${iconSizes[size]} relative rounded-2xl bg-gradient-to-tr from-[#263B73] via-[#485C96] to-[#8798F7] flex items-center justify-center p-2 shadow-lg shadow-[#8798F7]/25 group-hover:shadow-[#65CFC3]/35 transition-all duration-300 group-hover:scale-105 border border-white/40 overflow-hidden shrink-0`}
      >
        {/* Animated Aurora Light Sheen Sweep */}
        {animated && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full motion-safe:animate-[shimmer_3s_infinite_ease-in-out] pointer-events-none"></div>
        )}

        {/* Ambient Radial Aurora Glow */}
        <div className="absolute inset-0 bg-radial-gradient from-[#65CFC3]/20 via-transparent to-transparent opacity-75 motion-safe:animate-pulse"></div>

        {/* Custom SVG Icon combining Cap, Bridge ("Setu") and 4-Point AI Spark */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-white drop-shadow-sm relative z-10"
        >
          {/* Mortarboard / Academic Diamond Plane */}
          <path
            d="M12 2.5L2 7.5L12 12.5L22 7.5L12 2.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          />
          {/* Cap Skull Base & Tassel Cord */}
          <path
            d="M6 10V15C6 15 8.5 16.5 12 16.5C15.5 16.5 18 15 18 15V10"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Parabolic Bridge / Portal Archway ("Setu") */}
          <path
            d="M9 21.5V19.5C9 17.8431 10.3431 16.5 12 16.5C13.6569 16.5 15 17.8431 15 19.5V21.5"
            stroke="#65CFC3"
            strokeWidth="2"
            strokeLinecap="round"
            className={`${animated ? 'motion-safe:animate-[pulse_3s_ease-in-out_infinite]' : ''}`}
          />
          {/* 4-Point AI Sparkle in upper corner */}
          <path
            d="M19 2C19 3.2 19.8 4 21 4C19.8 4 19 4.8 19 6C19 4.8 18.2 4 17 4C18.2 4 19 3.2 19 2Z"
            fill="#65CFC3"
            className={`${animated ? 'motion-safe:animate-[spin_8s_linear_infinite] origin-[19px_4px]' : ''}`}
          />
        </svg>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className="flex items-center space-x-1.5 leading-none">
          <span className={`font-display font-extrabold ${textSizes[size]} tracking-tight ${textColor}`}>
            Scholar<span className="text-[#8798F7] group-hover:text-[#65CFC3] transition-colors">Setu</span>
          </span>
          <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-[#65CFC3]/20 text-[#65CFC3] border border-[#65CFC3]/40 tracking-wider">
            AI
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`${subtitleSizes[size]} tracking-widest ${subtitleColor} font-bold uppercase mt-1 leading-none`}
          >
            Arctic Aurora Intelligence
          </span>
        )}
      </div>
    </div>
  );
};

export default ScholarSetuLogo;
