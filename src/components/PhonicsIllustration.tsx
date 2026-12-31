import React from 'react';
import { GENERATED_ILLUSTRATIONS } from '../data/phonicsData';

interface PhonicsIllustrationProps {
  illustrationKey: string;
  label: string;
  className?: string;
}

/**
 * Renders either a generated high-resolution picture-book illustration
 * or a custom crisp inline vector illustration so every letter and word
 * has a vibrant visual asset with zero broken images.
 */
export const PhonicsIllustration: React.FC<PhonicsIllustrationProps> = ({
  illustrationKey,
  label,
  className = 'w-full h-full',
}) => {
  const key = illustrationKey.toLowerCase();
  const generatedSrc = GENERATED_ILLUSTRATIONS[key];

  if (generatedSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#F0FDFA] ${className}`}>
        <img
          src={generatedSrc}
          alt={label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${getBgTint(key)} ${className}`}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-xs" aria-hidden="true">
        {renderVectorArt(key)}
      </svg>
    </div>
  );
};

function getBgTint(key: string): string {
  switch (key) {
    case 'fish':
    case 'igloo':
    case 'umbrella':
    case 'cup':
      return 'bg-[#E0F2FE]';
    case 'pig':
    case 'hat':
    case 'bug':
    case 'jam':
      return 'bg-[#F3E8FF]';
    case 'tiger':
    case 'lion':
    case 'fox':
    case 'egg':
      return 'bg-[#FEF3C7]';
    default:
      return 'bg-[#CCFBF1]';
  }
}

function renderVectorArt(key: string): React.ReactNode {
  switch (key) {
    case 'fish':
      return (
        <g>
          <path d="M35 80 C55 48, 105 48, 122 80 C105 112, 55 112, 35 80 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" />
          <path d="M120 80 L144 58 L144 102 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M75 54 L92 38 L95 57 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="57" cy="74" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <circle cx="56" cy="74" r="2.5" fill="#0F172A" />
          <path d="M46 90 Q54 96 63 90" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="64" r="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="18" cy="48" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
        </g>
      );

    case 'pig':
      return (
        <g>
          <circle cx="46" cy="50" r="16" fill="#F472B6" stroke="#0F172A" strokeWidth="4" />
          <circle cx="114" cy="50" r="16" fill="#F472B6" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="84" r="44" fill="#F9A8D4" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="80" cy="94" rx="22" ry="15" fill="#F472B6" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="72" cy="94" r="4" fill="#0F172A" />
          <circle cx="88" cy="94" r="4" fill="#0F172A" />
          <circle cx="62" cy="72" r="5" fill="#0F172A" />
          <circle cx="98" cy="72" r="5" fill="#0F172A" />
          <path d="M68 114 Q80 122 92 114" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'tiger':
      return (
        <g>
          <circle cx="45" cy="46" r="15" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" />
          <circle cx="115" cy="46" r="15" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="82" r="44" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
          <path d="M80 40 L80 56 M66 44 L70 57 M94 44 L90 57" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <path d="M38 78 L52 80 M122 78 L108 80" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="80" cy="96" rx="20" ry="15" fill="#FEF3C7" stroke="#0F172A" strokeWidth="3" />
          <polygon points="73,90 87,90 80,98" fill="#0F172A" />
          <circle cx="62" cy="73" r="5" fill="#0F172A" />
          <circle cx="98" cy="73" r="5" fill="#0F172A" />
          <path d="M70 103 Q80 110 90 103" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'igloo':
      return (
        <g>
          <rect x="18" y="114" width="124" height="16" rx="8" fill="#BAE6FD" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M28 114 C28 58, 132 58, 132 114 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <path d="M40 84 L120 84 M32 98 L128 98 M62 63 L62 84 M98 63 L98 84 M80 84 L80 98" stroke="#7DD3FC" strokeWidth="3" />
          <path d="M62 114 C62 84, 98 84, 98 114 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'nest':
      return (
        <g>
          <ellipse cx="64" cy="74" rx="14" ry="18" fill="#BAE6FD" stroke="#0F172A" strokeWidth="3.5" />
          <ellipse cx="94" cy="72" rx="14" ry="18" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.5" />
          <ellipse cx="79" cy="78" rx="13" ry="17" fill="#DDD6FE" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M28 84 C28 124, 132 124, 132 84 Z" fill="#B45309" stroke="#0F172A" strokeWidth="4" />
          <path d="M38 96 Q80 108 122 96 M46 108 Q80 116 114 108" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'ball':
      return (
        <g>
          <circle cx="80" cy="80" r="46" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" />
          <path d="M80 34 C96 58, 96 102, 80 126" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M80 34 C64 58, 64 102, 80 126" fill="#EF4444" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="80" cy="40" r="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'map':
      return (
        <g>
          <polygon points="24,42 60,32 100,44 136,34 136,118 100,128 60,116 24,126" fill="#FEF3C7" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="60" y1="32" x2="60" y2="116" stroke="#D97706" strokeWidth="2.5" />
          <line x1="100" y1="44" x2="100" y2="128" stroke="#D97706" strokeWidth="2.5" />
          <path d="M38 92 Q66 64 88 86 T116 68" fill="none" stroke="#0D9488" strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
          <path d="M110 56 L124 70 M124 56 L110 70" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
        </g>
      );

    case 'cup':
      return (
        <g>
          <path d="M108 64 C132 64, 132 102, 106 102" fill="none" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
          <path d="M108 64 C132 64, 132 102, 106 102" fill="none" stroke="#0D9488" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 50 L110 50 L102 120 C100 126, 54 126, 52 120 Z" fill="#14B8A6" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="77" cy="50" rx="33" ry="8" fill="#FEF3C7" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="77" cy="86" r="11" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'pin':
      return (
        <g>
          <line x1="80" y1="74" x2="80" y2="132" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
          <circle cx="80" cy="52" r="26" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <circle cx="71" cy="43" r="7" fill="#FCA5A5" />
        </g>
      );

    case 'mat':
    case 'sat':
      return (
        <g>
          <polygon points="24,104 48,64 134,64 114,104" fill="#14B8A6" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="36,96 54,72 120,72 106,96" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <line x1="20" y1="72" x2="36" y2="72" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <line x1="16" y1="88" x2="30" y2="88" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <line x1="126" y1="72" x2="142" y2="72" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <line x1="120" y1="88" x2="138" y2="88" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'bed':
      return (
        <g>
          <rect x="24" y="54" width="12" height="72" rx="4" fill="#92400E" stroke="#0F172A" strokeWidth="3.5" />
          <rect x="124" y="72" width="12" height="54" rx="4" fill="#92400E" stroke="#0F172A" strokeWidth="3.5" />
          <rect x="34" y="82" width="92" height="28" rx="6" fill="#7C3AED" stroke="#0F172A" strokeWidth="3.5" />
          <rect x="38" y="68" width="28" height="16" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <rect x="64" y="82" width="62" height="28" rx="6" fill="#38BDF8" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      );

    case 'jet':
      return (
        <g>
          <path d="M22 86 L62 72 L96 42 L110 42 L94 72 L134 72 C142 72, 146 82, 134 88 L94 92 L110 118 L96 118 L66 92 L22 86 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="108" cy="80" rx="14" ry="6" fill="#FEF3C7" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'hat':
      return (
        <g>
          <path d="M46 92 L58 46 C62 38, 98 38, 102 46 L114 92 Z" fill="#7C3AED" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="49" y="80" width="62" height="12" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
          <ellipse cx="80" cy="96" rx="56" ry="12" fill="#8B5CF6" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'fox':
      return (
        <g>
          <polygon points="38,38 64,56 42,74" fill="#F97316" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="122,38 96,56 118,74" fill="#F97316" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M36 74 C36 48, 124 48, 124 74 L80 122 Z" fill="#FB923C" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M44 82 L80 122 L116 82 Q80 94 44 82 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <circle cx="64" cy="76" r="4.5" fill="#0F172A" />
          <circle cx="96" cy="76" r="4.5" fill="#0F172A" />
          <circle cx="80" cy="118" r="6" fill="#0F172A" />
        </g>
      );

    case 'bug':
      return (
        <g>
          <path d="M64 42 Q54 26 44 30 M96 42 Q106 26 116 30" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="80" cy="88" rx="34" ry="38" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <path d="M50 66 Q80 56 110 66" fill="none" stroke="#0F172A" strokeWidth="4" />
          <line x1="80" y1="62" x2="80" y2="126" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="66" cy="84" r="6" fill="#0F172A" />
          <circle cx="94" cy="84" r="6" fill="#0F172A" />
          <circle cx="68" cy="106" r="5" fill="#0F172A" />
          <circle cx="92" cy="106" r="5" fill="#0F172A" />
          <circle cx="71" cy="52" r="4" fill="#FFFFFF" />
          <circle cx="89" cy="52" r="4" fill="#FFFFFF" />
        </g>
      );

    case 'egg':
      return (
        <g>
          <path d="M80 28 C108 28, 120 72, 120 94 C120 120, 102 132, 80 132 C58 132, 40 120, 40 94 C40 72, 52 28, 80 28 Z" fill="#FFFBEB" stroke="#0F172A" strokeWidth="4" />
          <path d="M58 58 Q66 44 76 42" fill="none" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="68" cy="86" r="4" fill="#0F172A" />
          <circle cx="92" cy="86" r="4" fill="#0F172A" />
          <path d="M72 98 Q80 106 88 98" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'octopus':
      return (
        <g>
          <circle cx="80" cy="64" r="34" fill="#8B5CF6" stroke="#0F172A" strokeWidth="4" />
          <path d="M46 90 Q32 114 44 124 M62 94 Q56 122 66 126 M80 96 Q80 124 84 128 M98 94 Q104 122 96 126 M114 90 Q128 114 116 124" fill="none" stroke="#7C3AED" strokeWidth="10" strokeLinecap="round" />
          <circle cx="68" cy="62" r="5" fill="#FFFFFF" />
          <circle cx="92" cy="62" r="5" fill="#FFFFFF" />
          <circle cx="69" cy="62" r="2.5" fill="#0F172A" />
          <circle cx="93" cy="62" r="2.5" fill="#0F172A" />
          <path d="M72 76 Q80 83 88 76" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'umbrella':
      return (
        <g>
          <path d="M80 76 L80 118 C80 128, 94 128, 94 118" fill="none" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
          <path d="M26 78 C26 42, 134 42, 134 78 Q116 70 98 78 Q80 70 62 78 Q44 70 26 78 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M62 78 C62 48, 98 48, 98 78 Z" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
          <line x1="80" y1="36" x2="80" y2="48" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'mop':
      return (
        <g>
          <line x1="80" y1="24" x2="80" y2="92" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
          <rect x="52" y="84" width="56" height="14" rx="5" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M48 98 L40 128 M62 98 L58 130 M80 98 L80 130 M98 98 L102 130 M112 98 L120 128" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
          <path d="M48 98 L40 128 M62 98 L58 130 M80 98 L80 130 M98 98 L102 130 M112 98 L120 128" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'net':
      return (
        <g>
          <line x1="30" y1="126" x2="72" y2="86" stroke="#B45309" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="96" cy="64" rx="34" ry="26" transform="rotate(-35 96 64)" fill="#CCFBF1" stroke="#0F172A" strokeWidth="4" />
          <path d="M74 62 L116 62 M80 48 L112 78 M80 78 L112 48" stroke="#0D9488" strokeWidth="2.5" />
        </g>
      );

    case 'box':
      return (
        <g>
          <rect x="34" y="48" width="92" height="76" rx="8" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
          <path d="M34 68 L126 68 M80 48 L80 124" stroke="#D97706" strokeWidth="3.5" />
          <polygon points="34,48 48,32 112,32 126,48" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'kite':
      return (
        <g>
          <polygon points="80,26 122,70 80,114 38,70" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="80,26 122,70 80,70" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3" />
          <polygon points="80,70 38,70 80,114" fill="#14B8A6" stroke="#0F172A" strokeWidth="3" />
          <path d="M80 114 Q68 128 84 138" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'lion':
      return (
        <g>
          <circle cx="80" cy="80" r="48" fill="#D97706" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="82" r="32" fill="#FCD34D" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="68" cy="76" r="4.5" fill="#0F172A" />
          <circle cx="92" cy="76" r="4.5" fill="#0F172A" />
          <polygon points="74,86 86,86 80,93" fill="#0F172A" />
          <path d="M72 98 Q80 104 88 98" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'goat':
      return (
        <g>
          <path d="M58 46 Q48 24 40 30 M102 46 Q112 24 120 30" fill="none" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="80" cy="82" rx="34" ry="38" fill="#F8FAFC" stroke="#0F172A" strokeWidth="4" />
          <circle cx="66" cy="74" r="4.5" fill="#0F172A" />
          <circle cx="94" cy="74" r="4.5" fill="#0F172A" />
          <path d="M72 120 L80 134 L88 120" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" />
          <ellipse cx="80" cy="96" rx="14" ry="10" fill="#FDE68A" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'queen':
      return (
        <g>
          <polygon points="36,104 46,48 64,74 80,40 96,74 114,48 124,104" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="80" cy="84" r="9" fill="#7C3AED" stroke="#0F172A" strokeWidth="3" />
          <circle cx="46" cy="44" r="6" fill="#0EA5E9" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="80" cy="36" r="6" fill="#EF4444" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="114" cy="44" r="6" fill="#0EA5E9" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      );

    case 'rabbit':
      return (
        <g>
          <ellipse cx="64" cy="46" rx="11" ry="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="96" cy="46" rx="11" ry="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="92" r="34" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <circle cx="67" cy="86" r="4.5" fill="#0F172A" />
          <circle cx="93" cy="86" r="4.5" fill="#0F172A" />
          <ellipse cx="80" cy="96" rx="6" ry="4" fill="#F472B6" />
          <path d="M72 104 Q80 110 88 104" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'van':
      return (
        <g>
          <path d="M24 98 L24 60 C24 52, 30 48, 38 48 L98 48 L124 72 L134 76 L134 98 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="40" y="56" width="28" height="20" rx="4" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3" />
          <polygon points="76,56 96,56 112,72 76,72" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3" />
          <circle cx="50" cy="102" r="14" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="110" cy="102" r="14" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="50" cy="102" r="5" fill="#FFFFFF" />
          <circle cx="110" cy="102" r="5" fill="#FFFFFF" />
        </g>
      );

    case 'watch':
      return (
        <g>
          <rect x="64" y="20" width="32" height="120" rx="8" fill="#14B8A6" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="80" r="32" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <line x1="80" y1="80" x2="80" y2="58" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <line x1="80" y1="80" x2="96" y2="86" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="80" r="4" fill="#0F172A" />
        </g>
      );

    case 'yoyo':
      return (
        <g>
          <path d="M80 22 L80 54" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="80" cy="88" r="36" fill="#7C3AED" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="88" r="18" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="80" cy="88" r="6" fill="#FFFFFF" />
        </g>
      );

    case 'zebra':
      return (
        <g>
          <ellipse cx="80" cy="86" rx="34" ry="38" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <path d="M52 68 L72 72 M108 68 L88 72 M48 86 L68 88 M112 86 L92 88" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="67" cy="76" r="4.5" fill="#0F172A" />
          <circle cx="93" cy="76" r="4.5" fill="#0F172A" />
          <ellipse cx="80" cy="106" rx="18" ry="12" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'cape':
      return (
        <g>
          <path d="M56 36 Q80 46 104 36 L128 122 Q80 132 32 122 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M56 36 Q80 48 104 36 L98 52 Q80 58 62 52 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="3" />
          <circle cx="80" cy="48" r="6" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      );

    case 'pine':
    case 'tree':
      return (
        <g>
          <rect x="70" y="106" width="20" height="30" rx="4" fill="#92400E" stroke="#0F172A" strokeWidth="3.5" />
          <polygon points="80,22 122,74 38,74" fill="#10B981" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="80,48 128,108 32,108" fill="#059669" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'tube':
    case 'paint':
      return (
        <g>
          <rect x="52" y="42" width="56" height="84" rx="14" fill="#38BDF8" stroke="#0F172A" strokeWidth="4" />
          <rect x="66" y="24" width="28" height="20" rx="4" fill="#F59E0B" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="80" cy="84" r="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
        </g>
      );

    case 'cake':
      return (
        <g>
          <rect x="34" y="76" width="92" height="46" rx="10" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
          <path d="M34 88 Q50 100 66 88 Q80 100 96 88 Q112 100 126 88 L126 76 L34 76 Z" fill="#F472B6" stroke="#0F172A" strokeWidth="3.5" />
          <rect x="75" y="44" width="10" height="32" rx="3" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3" />
          <path d="M80 24 C88 32, 86 42, 80 42 C74 42, 72 32, 80 24 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      );

    case 'black':
      return (
        <g>
          <circle cx="80" cy="80" r="46" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
          <circle cx="64" cy="64" r="10" fill="#475569" />
        </g>
      );

    case 'clap':
    case 'hand':
    case 'help':
      return (
        <g>
          <path d="M52 84 L52 46 C52 38, 62 38, 62 46 L62 76 L62 36 C62 28, 74 28, 74 36 L74 74 L74 32 C74 24, 86 24, 86 32 L86 74 L86 40 C86 32, 98 32, 98 40 L98 84 L112 72 C120 66, 128 74, 120 84 L100 116 C92 128, 64 128, 56 112 Z" fill="#FCD34D" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'flag':
      return (
        <g>
          <line x1="42" y1="26" x2="42" y2="134" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
          <path d="M46 32 L128 46 L112 66 L128 86 L46 86 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="76" cy="59" r="11" fill="#FBBF24" />
        </g>
      );

    case 'smile':
    case 'baby':
      return (
        <g>
          <circle cx="80" cy="80" r="46" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
          <circle cx="64" cy="68" r="5" fill="#0F172A" />
          <circle cx="96" cy="68" r="5" fill="#0F172A" />
          <path d="M56 90 Q80 114 104 90" fill="none" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );

    case 'sled':
      return (
        <g>
          <path d="M28 112 L120 112 C134 112, 138 96, 126 92" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <rect x="34" y="82" width="84" height="16" rx="6" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <line x1="52" y1="98" x2="52" y2="112" stroke="#0F172A" strokeWidth="4" />
          <line x1="100" y1="98" x2="100" y2="112" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'brick':
      return (
        <g>
          <polygon points="24,68 78,46 136,68 82,92" fill="#EF4444" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="24,68 82,92 82,122 24,98" fill="#DC2626" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="82,92 136,68 136,98 82,122" fill="#B91C1C" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'crab':
      return (
        <g>
          <ellipse cx="80" cy="92" rx="38" ry="26" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <circle cx="42" cy="54" r="14" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <circle cx="118" cy="54" r="14" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
          <circle cx="68" cy="84" r="4" fill="#0F172A" />
          <circle cx="92" cy="84" r="4" fill="#0F172A" />
          <path d="M68 100 Q80 108 92 100" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'drum':
      return (
        <g>
          <rect x="34" y="54" width="92" height="64" rx="10" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="80" cy="54" rx="46" ry="14" fill="#FEF3C7" stroke="#0F172A" strokeWidth="4" />
          <path d="M40 68 L60 112 L80 68 L100 112 L120 68" fill="none" stroke="#FBBF24" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'frog':
      return (
        <g>
          <circle cx="54" cy="52" r="16" fill="#22C55E" stroke="#0F172A" strokeWidth="4" />
          <circle cx="106" cy="52" r="16" fill="#22C55E" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="80" cy="90" rx="44" ry="32" fill="#4ADE80" stroke="#0F172A" strokeWidth="4" />
          <circle cx="54" cy="52" r="6" fill="#FFFFFF" />
          <circle cx="106" cy="52" r="6" fill="#FFFFFF" />
          <circle cx="54" cy="52" r="3" fill="#0F172A" />
          <circle cx="106" cy="52" r="3" fill="#0F172A" />
          <path d="M56 96 Q80 112 104 96" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'pram':
    case 'car':
      return (
        <g>
          <path d="M24 98 L34 62 C38 52, 92 52, 102 62 L134 78 L134 98 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="46" y="60" width="46" height="20" rx="4" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3" />
          <circle cx="50" cy="102" r="14" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="110" cy="102" r="14" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="50" cy="102" r="5" fill="#FFFFFF" />
          <circle cx="110" cy="102" r="5" fill="#FFFFFF" />
        </g>
      );

    case 'gift':
      return (
        <g>
          <rect x="34" y="54" width="92" height="72" rx="8" fill="#EC4899" stroke="#0F172A" strokeWidth="4" />
          <rect x="70" y="54" width="20" height="72" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
          <rect x="34" y="78" width="92" height="18" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
          <ellipse cx="66" cy="44" rx="14" ry="10" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
          <ellipse cx="94" cy="44" rx="14" ry="10" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      );

    case 'coin':
      return (
        <g>
          <circle cx="80" cy="80" r="44" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="80" r="32" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <polygon points="80,58 86,73 102,73 89,83 94,98 80,89 66,98 71,83 58,73 74,73" fill="#D97706" />
        </g>
      );

    case 'lamp':
    case 'light':
      return (
        <g>
          <polygon points="52,40 108,40 124,88 36,88" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="80" y1="88" x2="80" y2="124" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="80" cy="128" rx="30" ry="8" fill="#0D9488" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      );

    case 'sink':
      return (
        <g>
          <path d="M98 44 C98 28, 76 28, 76 48 L76 58" fill="none" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
          <rect x="30" y="72" width="100" height="20" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <path d="M44 92 L116 92 L106 124 L54 124 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'tent':
      return (
        <g>
          <polygon points="80,32 136,124 24,124" fill="#14B8A6" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="80,72 100,124 60,124" fill="#0F172A" />
        </g>
      );

    case 'desk':
      return (
        <g>
          <rect x="24" y="54" width="112" height="16" rx="4" fill="#D97706" stroke="#0F172A" strokeWidth="4" />
          <line x1="36" y1="70" x2="36" y2="126" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <line x1="124" y1="70" x2="124" y2="126" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <rect x="46" y="70" width="68" height="22" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      );

    case 'ship':
    case 'boat':
      return (
        <g>
          <polygon points="80,26 80,86 124,86" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="74,40 74,86 40,86" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M22 92 L138 92 L118 124 L42 124 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );

    case 'chip':
    case 'pie':
      return (
        <g>
          <circle cx="80" cy="84" r="44" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="84" r="32" fill="#F59E0B" stroke="#D97706" strokeWidth="3" />
          <line x1="80" y1="52" x2="80" y2="116" stroke="#FEF3C7" strokeWidth="4" />
          <line x1="48" y1="84" x2="112" y2="84" stroke="#FEF3C7" strokeWidth="4" />
        </g>
      );

    case 'thumb':
      return (
        <g>
          <path d="M56 76 L72 34 C76 26, 88 28, 86 40 L82 68 L112 68 C122 68, 124 80, 116 84 C122 90, 120 100, 112 102 C116 110, 110 118, 102 118 L56 118 Z" fill="#FCD34D" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="34" y="72" width="22" height="48" rx="6" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'whale':
      return (
        <g>
          <path d="M26 92 C26 52, 112 48, 122 86 L140 70 L134 102 C118 118, 26 122, 26 92 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="48" cy="80" r="4.5" fill="#0F172A" />
          <path d="M70 48 Q64 28 52 34 M76 48 Q84 28 96 34" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'phone':
      return (
        <g>
          <rect x="52" y="24" width="56" height="112" rx="12" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <rect x="60" y="38" width="40" height="74" rx="4" fill="#E0F2FE" />
          <circle cx="80" cy="124" r="5" fill="#FFFFFF" />
        </g>
      );

    case 'duck':
    case 'bird':
      return (
        <g>
          <circle cx="72" cy="56" r="24" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="86" cy="98" rx="38" ry="26" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
          <polygon points="48,54 30,60 48,66" fill="#F97316" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="64" cy="50" r="4" fill="#0F172A" />
        </g>
      );

    case 'ring':
      return (
        <g>
          <circle cx="80" cy="90" r="34" fill="none" stroke="#F59E0B" strokeWidth="12" />
          <circle cx="80" cy="90" r="34" fill="none" stroke="#0F172A" strokeWidth="3" />
          <polygon points="80,32 96,48 80,62 64,48" fill="#38BDF8" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      );

    case 'bridge':
      return (
        <g>
          <path d="M20 112 L140 112" stroke="#0EA5E9" strokeWidth="10" strokeLinecap="round" />
          <path d="M26 106 Q80 54 134 106" fill="none" stroke="#B45309" strokeWidth="10" strokeLinecap="round" />
          <line x1="50" y1="68" x2="50" y2="112" stroke="#0F172A" strokeWidth="4" />
          <line x1="110" y1="68" x2="110" y2="112" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'napkin':
      return (
        <g>
          <polygon points="80,32 132,118 28,118" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="80" y1="32" x2="80" y2="118" stroke="#CBD5E1" strokeWidth="3" />
        </g>
      );

    case 'robot':
      return (
        <g>
          <line x1="80" y1="22" x2="80" y2="42" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="22" r="6" fill="#EF4444" stroke="#0F172A" strokeWidth="3" />
          <rect x="44" y="42" width="72" height="62" rx="14" fill="#94A3B8" stroke="#0F172A" strokeWidth="4" />
          <circle cx="64" cy="68" r="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" />
          <circle cx="96" cy="68" r="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" />
          <rect x="62" y="86" width="36" height="8" rx="4" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="52" y="106" width="56" height="24" rx="6" fill="#64748B" stroke="#0F172A" strokeWidth="4" />
        </g>
      );

    case 'rain':
    case 'cloud':
      return (
        <g>
          <path d="M44 82 C28 82, 24 62, 40 56 C44 36, 76 34, 88 50 C108 42, 132 58, 122 82 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="54" y1="96" x2="48" y2="116" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
          <line x1="80" y1="96" x2="74" y2="116" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
          <line x1="106" y1="96" x2="100" y2="116" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
        </g>
      );

    case 'leaf':
      return (
        <g>
          <path d="M36 120 C36 60, 86 30, 126 36 C126 84, 96 122, 36 120 Z" fill="#22C55E" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M36 120 L110 50" stroke="#14532D" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'shoe':
      return (
        <g>
          <path d="M32 104 L32 66 L64 66 L76 86 L124 88 C134 90, 134 108, 124 108 L32 108 Z" fill="#7C3AED" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="30" y="106" width="98" height="10" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      );

    case 'cow':
      return (
        <g>
          <ellipse cx="80" cy="82" rx="40" ry="38" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <circle cx="56" cy="56" r="14" fill="#0F172A" />
          <ellipse cx="80" cy="100" rx="26" ry="16" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="66" cy="72" r="4.5" fill="#0F172A" />
          <circle cx="94" cy="72" r="4.5" fill="#0F172A" />
        </g>
      );

    case 'fork':
      return (
        <g>
          <line x1="80" y1="74" x2="80" y2="132" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
          <path d="M62 32 L62 66 C62 76, 98 76, 98 66 L98 32" fill="none" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
          <line x1="80" y1="32" x2="80" y2="74" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
        </g>
      );

    case 'wave':
      return (
        <g>
          <path d="M20 96 Q48 56 80 86 T140 76 L140 124 L20 124 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M30 82 Q54 62 78 78" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'picnic':
    case 'basket':
      return (
        <g>
          <path d="M46 66 C46 34, 114 34, 114 66" fill="none" stroke="#92400E" strokeWidth="6" />
          <polygon points="30,66 130,66 118,120 42,120" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="36" y1="90" x2="124" y2="90" stroke="#B45309" strokeWidth="3.5" />
        </g>
      );

    case 'magnet':
      return (
        <g>
          <path d="M46 36 L46 84 C46 112, 114 112, 114 84 L114 36" fill="none" stroke="#EF4444" strokeWidth="18" strokeLinecap="butt" />
          <rect x="37" y="36" width="18" height="16" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="105" y="36" width="18" height="16" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      );

    default:
      return (
        <g>
          <circle cx="80" cy="80" r="42" fill="#14B8A6" stroke="#0F172A" strokeWidth="4" />
          <circle cx="80" cy="80" r="20" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
        </g>
      );
  }
}
