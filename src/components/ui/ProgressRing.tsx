import React from 'react';

interface ProgressRingProps {
  value: number;
  max: number;
  label: string;
  sublabel?: string;
  color: 'teal' | 'blue' | 'yellow' | 'purple' | 'coral';
  size?: number;
}

const COLOR_MAP: Record<
  ProgressRingProps['color'],
  { stroke: string; track: string; text: string; bg: string }
> = {
  teal: {
    stroke: '#20BFA9',
    track: '#CCFBF1',
    text: 'text-[#0F766E]',
    bg: 'bg-[#F0FDFA] border-[#20BFA9]/40',
  },
  blue: {
    stroke: '#3979E8',
    track: '#DBEAFE',
    text: 'text-[#2557B8]',
    bg: 'bg-[#EFF6FF] border-[#3979E8]/35',
  },
  yellow: {
    stroke: '#E5A918',
    track: '#FEF3C7',
    text: 'text-[#9A6B04]',
    bg: 'bg-[#FFFDF2] border-[#FFD45C]',
  },
  purple: {
    stroke: '#8B72E0',
    track: '#EDE9FE',
    text: 'text-[#5B44B8]',
    bg: 'bg-[#F5F3FF] border-[#A995EF]/50',
  },
  coral: {
    stroke: '#FF806F',
    track: '#FFE4E0',
    text: 'text-[#C23F2D]',
    bg: 'bg-[#FFF4F2] border-[#FF806F]/45',
  },
};

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max,
  label,
  sublabel,
  color,
  size = 82,
}) => {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const palette = COLOR_MAP[color];

  return (
    <div
      className={`rounded-3xl border p-4 flex items-center gap-3.5 shadow-2xs transition-transform duration-150 hover:-translate-y-0.5 ${palette.bg}`}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={palette.track}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display text-lg font-extrabold tabular-nums ${palette.text}`}>
            {value}
          </span>
          {max > 1 && (
            <span className="text-[10px] font-bold text-[#64748B] tabular-nums leading-none">
              /{max}
            </span>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <p className="font-display font-bold text-sm sm:text-base text-[#0F172A] leading-tight">
          {label}
        </p>
        {sublabel && (
          <p className="text-xs font-medium text-[#475569] mt-0.5 leading-snug">{sublabel}</p>
        )}
      </div>
    </div>
  );
};
