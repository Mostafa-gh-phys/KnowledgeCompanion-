import React from 'react';

interface LearningCompassLogoProps {
  size?: number;
  className?: string;
}

export const LearningCompassLogo: React.FC<LearningCompassLogoProps> = ({
  size = 26,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="lc-warm-circle" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF7" />
        <stop offset="100%" stopColor="#FDE68A" />
      </linearGradient>
    </defs>

    {/* Light, warm circular compass frame */}
    <circle cx="16" cy="16" r="14.75" fill="url(#lc-warm-circle)" stroke="#D97706" strokeWidth="1.35" />
    <circle cx="16" cy="16" r="12.4" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="0.8" />

    {/* Cardinal compass ticks */}
    <line x1="16" y1="2.3" x2="16" y2="4.4" stroke="#B45309" strokeWidth="1.15" strokeLinecap="round" />
    <line x1="29.7" y1="16" x2="27.6" y2="16" stroke="#D97706" strokeWidth="1.05" strokeLinecap="round" />
    <line x1="16" y1="29.7" x2="16" y2="27.6" stroke="#D97706" strokeWidth="1.05" strokeLinecap="round" />
    <line x1="2.3" y1="16" x2="4.4" y2="16" stroke="#D97706" strokeWidth="1.05" strokeLinecap="round" />

    {/* Open book background inside the circle */}
    <path
      d="M6.4 12.2 C9.9 10.8, 13.7 11.2, 16 12.6 C18.3 11.2, 22.1 10.8, 25.6 12.2 L25.0 21.7 C21.5 20.5, 18.2 20.8, 16 22.2 C13.8 20.8, 10.5 20.5, 7.0 21.7 Z"
      fill="#FCD34D"
      fillOpacity="0.55"
      stroke="#B45309"
      strokeWidth="0.95"
      strokeLinejoin="round"
    />
    {/* Left & Right open parchment pages */}
    <path
      d="M7.3 11.3 C10.6 10.1, 13.8 10.6, 16 12.1 L16 21.0 C13.8 19.7, 10.7 19.4, 7.6 20.5 Z"
      fill="#FFFDF9"
      stroke="#92400E"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <path
      d="M24.7 11.3 C21.4 10.1, 18.2 10.6, 16 12.1 L16 21.0 C18.2 19.7, 21.3 19.4, 24.4 20.5 Z"
      fill="#FEF6E4"
      stroke="#92400E"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />

    {/* Subtle warm ruled lines on pages */}
    <path d="M9.2 14.0 Q11.8 13.5 14.2 14.3" stroke="#D97706" strokeOpacity="0.4" strokeWidth="0.65" strokeLinecap="round" />
    <path d="M9.2 16.4 Q11.8 15.9 14.2 16.7" stroke="#D97706" strokeOpacity="0.4" strokeWidth="0.65" strokeLinecap="round" />
    <path d="M17.8 14.3 Q20.2 13.5 22.8 14.0" stroke="#D97706" strokeOpacity="0.4" strokeWidth="0.65" strokeLinecap="round" />
    <path d="M17.8 16.7 Q20.2 15.9 22.8 16.4" stroke="#D97706" strokeOpacity="0.4" strokeWidth="0.65" strokeLinecap="round" />

    {/* Saved faceted compass pointer over the book */}
    <g transform="rotate(38 16 16)">
      {/* North pointer (warm terracotta-orange) */}
      <polygon points="16,6.4 19.1,16 16,16" fill="#C2410C" />
      <polygon points="16,6.4 12.9,16 16,16" fill="#EA580C" />
      {/* South pointer (warm amber-bronze) */}
      <polygon points="16,25.6 19.1,16 16,16" fill="#78350F" />
      <polygon points="16,25.6 12.9,16 16,16" fill="#B45309" />
    </g>

    {/* Warm ivory & terracotta center pivot */}
    <circle cx="16" cy="16" r="2.0" fill="#FFFDF7" stroke="#78350F" strokeWidth="1" />
    <circle cx="16" cy="16" r="0.8" fill="#C2410C" />
  </svg>
);
