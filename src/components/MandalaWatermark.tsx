import React from 'react';

interface MandalaWatermarkProps {
  tone?: 'gold' | 'plum';
  className?: string;
}

export const MandalaWatermark: React.FC<MandalaWatermarkProps> = ({
  tone = 'plum',
  className = '',
}) => {
  const strokeColor = tone === 'gold' ? '#F3DFB6' : '#3B0D24';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      fill="none"
      className={`pointer-events-none select-none opacity-[0.06] ${className}`}
    >
      <circle cx="180" cy="40" r="145" stroke={strokeColor} strokeWidth="1" />
      <circle cx="180" cy="40" r="112" stroke={strokeColor} strokeWidth="0.9" strokeDasharray="4 6" />
      <circle cx="180" cy="40" r="78" stroke={strokeColor} strokeWidth="1" />
      <circle cx="180" cy="40" r="42" stroke={strokeColor} strokeWidth="1" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 180 40)`}>
          <path
            d="M180 40 C192 70, 192 98, 180 120 C168 98, 168 70, 180 40 Z"
            stroke={strokeColor}
            strokeWidth="0.9"
          />
          <path
            d="M180 120 C186 136, 186 150, 180 162 C174 150, 174 136, 180 120 Z"
            stroke={strokeColor}
            strokeWidth="0.8"
          />
        </g>
      ))}
    </svg>
  );
};
