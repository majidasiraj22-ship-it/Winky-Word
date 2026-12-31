import React from 'react';

interface WinkeyWordsLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  tone?: 'student' | 'teacher';
}

export const WinkeyWordsLogo: React.FC<WinkeyWordsLogoProps> = ({
  size = 'md',
  showTagline = false,
  tone = 'student',
}) => {
  const iconBoxSize =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {/* Open-book + cheerful winking eye brand mark */}
      <span
        className={`${iconBoxSize} flex items-center justify-center shadow-xs shrink-0 ${
          tone === 'teacher'
            ? 'bg-gradient-to-br from-[#3979E8] to-[#20BFA9]'
            : 'bg-gradient-to-br from-[#20BFA9] via-[#3979E8] to-[#A995EF]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="w-[78%] h-[78%]" fill="none">
          {/* Open book pages */}
          <path
            d="M5 13.5C5 11.8 6.4 10.5 8.1 10.7C11.8 11.1 16.4 12.6 19.3 15.2V31.5C16.2 29.4 11.7 28.1 7.6 27.8C6.1 27.7 5 26.5 5 25V13.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M35 13.5C35 11.8 33.6 10.5 31.9 10.7C28.2 11.1 23.6 12.6 20.7 15.2V31.5C23.8 29.4 28.3 28.1 32.4 27.8C33.9 27.7 35 26.5 35 25V13.5Z"
            fill="#FFFDF5"
          />
          {/* Left bright eye & right happy wink */}
          <circle cx="12.5" cy="19.5" r="2.2" fill="#3979E8" />
          <path
            d="M25 20C26.1 18.2 28.6 18.2 29.7 20"
            stroke="#FF806F"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Sparkle star above book */}
          <path
            d="M20 4.5L21.3 8.1L25 9.4L21.3 10.7L20 14.3L18.7 10.7L15 9.4L18.7 8.1L20 4.5Z"
            fill="#FFD45C"
          />
        </svg>
      </span>

      <span className="flex flex-col items-start leading-none">
        <span className={`font-display ${textSize} font-extrabold tracking-tight text-[#0F172A]`}>
          <span className="text-[#3979E8]">Winkey</span>{' '}
          <span className="text-[#20BFA9]">Words</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-semibold text-[#475569] mt-0.5 tracking-normal">
            Every Word Opens a World.
          </span>
        )}
      </span>
    </span>
  );
};
