import React, { useEffect, useState } from 'react';
import { BookOpen, Mic, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  AudioPlaybackSource,
  AudioSpeed,
  getAudioAccent,
  getPhonemeAssetStatus,
  isAiQuotaLimited,
  isAiVoiceAvailable,
  isPhonemeAiCached,
  playBlendingSequence,
  playLetterName,
  playPhoneme,
  speakWord,
  subscribeAudioStatus,
} from '../utils/phonicsAudio';

interface DualPhonicsAudioControlsProps {
  phonemeKey: string;
  phonemeLabel: string;
  exampleWord: string;
  wordSegments?: string[];
  letterForNameCompare?: string;
  showLetterNameContrast?: boolean;
  speed: AudioSpeed;
  onPlayed?: () => void;
  compact?: boolean;
}

export const DualPhonicsAudioControls: React.FC<DualPhonicsAudioControlsProps> = ({
  phonemeKey,
  phonemeLabel,
  exampleWord,
  wordSegments,
  letterForNameCompare,
  showLetterNameContrast = false,
  speed,
  onPlayed,
  compact = false,
}) => {
  const [busyAction, setBusyAction] = useState<'phoneme' | 'word' | 'blend' | 'letter' | null>(null);
  const [lastAction, setLastAction] = useState<'phoneme' | 'word' | 'blend'>('phoneme');
  const [lastSource, setLastSource] = useState<AudioPlaybackSource | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeAudioStatus(() => setTick((t) => t + 1));
  }, []);

  useEffect(() => {
    setLastSource(null);
  }, [phonemeKey]);

  const assetStatus = getPhonemeAssetStatus(phonemeKey);
  const activeAccent = getAudioAccent();
  const isAiCached = isPhonemeAiCached(phonemeKey, activeAccent);
  const aiAvailable = isAiVoiceAvailable();
  const quotaLimited = isAiQuotaLimited();

  const handlePlayPhoneme = async () => {
    setBusyAction('phoneme');
    setLastAction('phoneme');
    try {
      const source = await playPhoneme(phonemeKey, speed);
      setLastSource(source);
      onPlayed?.();
    } finally {
      setBusyAction(null);
    }
  };

  const handlePlayWord = async () => {
    setBusyAction('word');
    setLastAction('word');
    try {
      await speakWord(exampleWord, speed);
      onPlayed?.();
    } finally {
      setBusyAction(null);
    }
  };

  const handlePlayBlend = async () => {
    if (!wordSegments || wordSegments.length < 2) return;
    setBusyAction('blend');
    setLastAction('blend');
    try {
      await playBlendingSequence(wordSegments, exampleWord, {}, speed);
      onPlayed?.();
    } finally {
      setBusyAction(null);
    }
  };

  const handleReplay = async () => {
    if (lastAction === 'word') {
      await handlePlayWord();
    } else if (lastAction === 'blend' && wordSegments && wordSegments.length > 1) {
      await handlePlayBlend();
    } else {
      await handlePlayPhoneme();
    }
  };

  const handlePlayLetterName = async () => {
    if (!letterForNameCompare) return;
    setBusyAction('letter');
    try {
      const source = await playLetterName(letterForNameCompare, speed);
      setLastSource(source);
    } finally {
      setBusyAction(null);
    }
  };

  const isHuman = assetStatus === 'human-recording' || lastSource === 'human-recording';
  const isAiVoice =
    !isHuman &&
    (lastSource === 'ai-teacher-voice' ||
      (lastSource === null && (isAiCached || aiAvailable)));

  const sourceBadge = isHuman ? (
    <span className="inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
      <Mic className="w-3 h-3" aria-hidden="true" />
      Human Recording ({activeAccent === 'en-GB' ? 'UK' : 'US'})
    </span>
  ) : isAiVoice ? (
    <span className="inline-flex items-center gap-1 rounded-lg bg-[#E0F2FE] border border-[#7DD3FC] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
      <Sparkles className="w-3 h-3" aria-hidden="true" />
      {isAiCached
        ? `AI Teacher Voice Cached (${activeAccent === 'en-GB' ? 'UK' : 'US'})`
        : `AI Teacher Voice (${activeAccent === 'en-GB' ? 'UK' : 'US'})`}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F1F5F9] border border-[#CBD5E1] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
      {quotaLimited
        ? `AI Quota Limit · Acoustic Fallback (${activeAccent === 'en-GB' ? 'UK' : 'US'})`
        : `Offline Acoustic Fallback (${activeAccent === 'en-GB' ? 'UK' : 'US'})`}
    </span>
  );

  return (
    <div
      className={`rounded-2xl border-2 border-[#CCFBF1] bg-[#F0FDFA]/70 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
          Listen &amp; Practise · Sound vs. Word
        </p>
        {sourceBadge}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Option A: Individual Sound */}
        <button
          type="button"
          onClick={handlePlayPhoneme}
          className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl font-bold bg-[#0D9488] hover:bg-[#0F766E] text-white border border-[#0F766E] border-b-4 cursor-pointer ${
            compact ? 'min-h-[42px] px-4 py-2 text-sm' : 'min-h-[50px] px-5 py-2.5 text-base'
          } ${busyAction === 'phoneme' ? 'animate-sound-pulse ring-2 ring-[#0D9488]/40' : ''}`}
        >
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sound Only: {phonemeLabel}</span>
        </button>

        {/* Option B: Sound in a Word */}
        <button
          type="button"
          onClick={handlePlayWord}
          className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl font-bold bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] border border-[#7DD3FC] border-b-4 border-b-[#38BDF8] cursor-pointer ${
            compact ? 'min-h-[42px] px-4 py-2 text-sm' : 'min-h-[50px] px-5 py-2.5 text-base'
          } ${busyAction === 'word' ? 'animate-sound-pulse ring-2 ring-[#0284C7]/40' : ''}`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>In Word: {exampleWord}</span>
        </button>

        {/* Replay Last Played */}
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay sound"
          className={`btn-tactile inline-flex items-center justify-center gap-1.5 rounded-2xl font-bold bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border border-[#FCD34D] border-b-4 border-b-[#F59E0B] cursor-pointer ${
            compact ? 'min-h-[42px] px-3.5 py-2 text-sm' : 'min-h-[50px] px-4 py-2.5 text-base'
          }`}
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Replay</span>
        </button>

        {/* Optional Phoneme-to-Word Blend Demo */}
        {wordSegments && wordSegments.length > 1 && (
          <button
            type="button"
            onClick={handlePlayBlend}
            className={`btn-tactile inline-flex items-center justify-center gap-1.5 rounded-2xl font-bold bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#6D28D9] border border-[#D8B4FE] border-b-4 border-b-[#A855F7] cursor-pointer ${
              compact ? 'min-h-[42px] px-3.5 py-2 text-sm' : 'min-h-[50px] px-4 py-2.5 text-base'
            } ${busyAction === 'blend' ? 'animate-sound-pulse' : ''}`}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sound → Word</span>
          </button>
        )}

        {/* Teacher-only Letter Name vs Phoneme Contrast */}
        {showLetterNameContrast && letterForNameCompare && (
          <button
            type="button"
            onClick={handlePlayLetterName}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#475569] cursor-pointer"
            title="Compare alphabet letter name vs phonics sound"
          >
            {busyAction === 'letter'
              ? `Playing "${letterForNameCompare}"...`
              : `Letter Name "${letterForNameCompare}" (Contrast)`}
          </button>
        )}
      </div>
    </div>
  );
};
