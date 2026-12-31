import React, { useState } from 'react';
import { Volume2, RotateCcw } from 'lucide-react';
import { AudioSpeed, playPhoneme, speakInstruction, speakWord } from '../utils/phonicsAudio';

interface SpeakerButtonProps {
  mode: 'phoneme' | 'word' | 'instruction';
  value: string;
  label: string;
  speed?: AudioSpeed;
  variant?: 'primary' | 'secondary' | 'amber' | 'purple' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: 'speaker' | 'repeat';
  onPlayed?: () => void;
  className?: string;
}

export const SpeakerButton: React.FC<SpeakerButtonProps> = ({
  mode,
  value,
  label,
  speed = 'normal',
  variant = 'primary',
  size = 'md',
  icon = 'speaker',
  onPlayed,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleClick = async () => {
    setIsPlaying(true);
    try {
      if (mode === 'phoneme') {
        await playPhoneme(value, speed);
      } else if (mode === 'word') {
        await speakWord(value, speed);
      } else {
        await speakInstruction(value, speed);
      }
      onPlayed?.();
    } finally {
      setIsPlaying(false);
    }
  };

  const variantClasses: Record<NonNullable<SpeakerButtonProps['variant']>, string> = {
    primary:
      'bg-[#0D9488] text-white hover:bg-[#0F766E] border border-[#0F766E] border-b-4 border-b-[#0F766E]',
    secondary:
      'bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] border border-[#7DD3FC] border-b-4 border-b-[#38BDF8]',
    amber:
      'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A] border border-[#FCD34D] border-b-4 border-b-[#F59E0B]',
    purple:
      'bg-[#F3E8FF] text-[#6D28D9] hover:bg-[#E9D5FF] border border-[#D8B4FE] border-b-4 border-b-[#A855F7]',
    ghost:
      'bg-white text-[#0F172A] hover:bg-[#F8FAFC] border border-[#CBD5E1] border-b-4 border-b-[#94A3B8]',
  };

  const sizeClasses: Record<NonNullable<SpeakerButtonProps['size']>, string> = {
    sm: 'min-h-[42px] px-3.5 py-2 text-sm gap-1.5',
    md: 'min-h-[46px] px-5 py-2.5 text-base gap-2',
    lg: 'min-h-[54px] px-6 py-3 text-lg gap-2.5',
  };

  const IconComponent = icon === 'repeat' ? RotateCcw : Volume2;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      aria-pressed={isPlaying}
      className={`btn-tactile inline-flex items-center justify-center rounded-2xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] whitespace-nowrap shrink-0 cursor-pointer ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${isPlaying ? 'animate-sound-pulse ring-2 ring-[#0D9488]/40' : ''} ${className}`}
    >
      <IconComponent className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};
