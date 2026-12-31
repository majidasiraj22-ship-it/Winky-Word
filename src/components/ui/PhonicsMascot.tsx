import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { WINKY_MASCOT_IMAGE } from '../../data/visualAssets';
import { AudioSpeed, speakInstruction } from '../../utils/phonicsAudio';

interface PhonicsMascotProps {
  message: string;
  subMessage?: string;
  audioSpeed?: AudioSpeed;
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
}

const CHEER_MESSAGES = [
  'Hi friend! I am Winky! Every word opens a world!',
  'Let us explore sounds, discover words, and become confident readers!',
  'You are doing great! Tap any letter, story, or game to keep growing!',
];

export const PhonicsMascot: React.FC<PhonicsMascotProps> = ({
  message,
  subMessage,
  audioSpeed = 'normal',
  size = 'md',
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const [cheerIdx, setCheerIdx] = useState<number | null>(null);

  const activeMessage = cheerIdx !== null ? CHEER_MESSAGES[cheerIdx] : message;

  const avatarSizeClass =
    size === 'lg'
      ? 'w-28 h-28 sm:w-36 sm:h-36'
      : size === 'sm'
      ? 'w-14 h-14'
      : 'w-20 h-20 sm:w-24 sm:h-24';

  const handleMascotTap = () => {
    const nextIdx = cheerIdx === null ? 0 : (cheerIdx + 1) % CHEER_MESSAGES.length;
    setCheerIdx(nextIdx);
    speakInstruction(CHEER_MESSAGES[nextIdx], audioSpeed);
  };

  return (
    <div className="flex items-center gap-3.5 sm:gap-4">
      <button
        type="button"
        onClick={handleMascotTap}
        title="Tap Winky to hear encouragement"
        aria-label="Tap Winky the Winkey Words mascot for voice encouragement"
        className={`relative shrink-0 rounded-full border-4 border-white shadow-md overflow-hidden bg-[#FFF9E6] hover:scale-105 transition-transform duration-200 cursor-pointer group ${avatarSizeClass}`}
      >
        {!imgError ? (
          <img
            src={WINKY_MASCOT_IMAGE}
            alt="Winky, the cheerful Winkey Words reading companion giving a friendly wink"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 100 100" className="w-full h-full p-2" aria-hidden="true">
            <circle cx="50" cy="54" r="34" fill="#FFD45C" />
            <circle cx="38" cy="46" r="11" fill="#FFFFFF" stroke="#3979E8" strokeWidth="3.5" />
            <circle cx="62" cy="46" r="11" fill="#FFFFFF" stroke="#3979E8" strokeWidth="3.5" />
            <circle cx="38" cy="46" r="4" fill="#0F172A" />
            <path d="M56 47 C59 42 65 42 68 47" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <polygon points="45,54 55,54 50,63" fill="#FF806F" />
          </svg>
        )}
        <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#3979E8] text-white flex items-center justify-center shadow-xs group-hover:bg-[#2557B8]">
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </button>

      {!compact && (
        <div className="relative bg-white/95 backdrop-blur-xs border-2 border-[#20BFA9]/35 rounded-2xl px-4 py-3 shadow-xs max-w-md">
          <p className="font-display font-bold text-sm sm:text-base text-[#0F172A] leading-snug">
            {activeMessage}
          </p>
          {subMessage && cheerIdx === null && (
            <p className="text-xs font-medium text-[#475569] mt-0.5">{subMessage}</p>
          )}
        </div>
      )}
    </div>
  );
};
