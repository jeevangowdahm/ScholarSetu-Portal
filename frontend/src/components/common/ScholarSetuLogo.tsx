import React from 'react';

interface ScholarSetuLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  className?: string;
}

export const ScholarSetuLogo: React.FC<ScholarSetuLogoProps> = ({
  size = 'md',
  showSubtitle = true,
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

  return (
    <div className={`flex items-center space-x-3 select-none group ${className}`}>
      {/* Arctic Aurora Emblem */}
      <div
        className={`${iconSizes[size]} relative rounded-2xl bg-gradient-to-tr from-[#263B73] via-[#8798F7] to-[#65CFC3] flex items-center justify-center p-2 shadow-lg shadow-[#8798F7]/25 group-hover:shadow-[#65CFC3]/30 transition-all duration-300 group-hover:scale-105 border border-white/40 overflow-hidden`}
      >
        {/* Subtle animated aurora glow background */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>

        {/* Custom SVG Icon combining Cap, Bridge ("Setu") and AI Spark */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-white drop-shadow-sm"
        >
          {/* Mortarboard / Academic Cap */}
          <path
            d="M12 2L2 7L12 12L22 7L12 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cap Tassel */}
          <path
            d="M6 9.5V15.5C6 15.5 8.5 17 12 17C15.5 17 18 15.5 18 15.5V9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bridge / Portal Archway ("Setu") */}
          <path
            d="M9 21V19C9 17.3431 10.3431 16 12 16C13.6569 16 15 17.3431 15 19V21"
            stroke="#65CFC3"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* 4-Point AI Sparkle in upper corner */}
          <path
            d="M19 2.5C19 3.5 19.5 4 20.5 4C19.5 4 19 4.5 19 5.5C19 4.5 18.5 4 17.5 4C18.5 4 19 3.5 19 2.5Z"
            fill="#FFF"
          />
        </svg>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className="flex items-center space-x-1.5 leading-none">
          <span className={`font-display font-extrabold ${textSizes[size]} tracking-tight text-[#172746]`}>
            Scholar<span className="text-[#8798F7] group-hover:text-[#65CFC3] transition-colors">Setu</span>
          </span>
          <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-[#65CFC3]/20 text-[#145A53] border border-[#65CFC3]/40 tracking-wider">
            AI
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`${subtitleSizes[size]} tracking-widest text-[#485c96] font-bold uppercase mt-1 leading-none`}
          >
            Arctic Aurora Intelligence
          </span>
        )}
      </div>
    </div>
  );
};

export default ScholarSetuLogo;
