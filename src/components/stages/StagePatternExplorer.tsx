import React, { useMemo, useState } from 'react';
import { Play, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  BEGINNING_BLENDS,
  CONSONANT_DIGRAPHS,
  DIPHTHONGS,
  ENDING_BLENDS,
  PatternItem,
  PHASE2_STAGE_META,
  R_CONTROLLED,
  TRIGRAPHS,
  VOWEL_TEAMS,
} from '../../data/phase2PhonicsData';
import {
  AudioSpeed,
  playBlendingSequence,
  playPhoneme,
  playSuccessChime,
  playTryAgainTone,
  speakWord,
} from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { DualPhonicsAudioControls } from '../DualPhonicsAudioControls';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';
import { StageAssessmentCard } from './StageAssessmentCard';

interface StagePatternExplorerProps {
  stage: 7 | 8 | 9 | 10 | 13 | 14 | 15;
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  passed: boolean;
  onPassed: (stage: number) => void;
  onSoundHeard: (id: string) => void;
}

export const StagePatternExplorer: React.FC<StagePatternExplorerProps> = ({
  stage,
  mode,
  audioSpeed,
  passed,
  onPassed,
  onSoundHeard,
}) => {
  const meta = PHASE2_STAGE_META[stage];
  const items: PatternItem[] = useMemo(() => {
    switch (stage) {
      case 7:
        return BEGINNING_BLENDS;
      case 8:
        return ENDING_BLENDS;
      case 9:
        return CONSONANT_DIGRAPHS;
      case 10:
        return TRIGRAPHS;
      case 13:
        return VOWEL_TEAMS;
      case 14:
        return DIPHTHONGS;
      case 15:
        return R_CONTROLLED;
    }
  }, [stage]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [blendJoined, setBlendJoined] = useState(false);
  const [activeSegIdx, setActiveSegIdx] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ status: 'idle' | 'correct' | 'retry'; message: string }>({
    status: 'idle',
    message: '',
  });

  // Reset selection cleanly when switching between stages
  const safeIdx = selectedIdx < items.length ? selectedIdx : 0;
  const current = items[safeIdx];
  const isBlendStage = stage === 7 || stage === 8;
  const isVowelHighlightStage = stage === 13 || stage === 14 || stage === 15;

  const cleanPattern = current.pattern.replace('-', '').toLowerCase();
  const segments = current.segments ?? [cleanPattern];

  // Interactive spot-the-pattern choices
  const patternOptions = useMemo(() => {
    const others = items.filter((it) => it.id !== current.id);
    const picked = [
      current,
      others[safeIdx % others.length],
      others[(safeIdx + 2) % others.length],
    ].filter(Boolean);
    const shift = safeIdx % picked.length;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [current, items, safeIdx]);

  const handleAnimateDemonstrate = async () => {
    setBlendJoined(false);
    await playBlendingSequence(
      segments.map((s) => s.toLowerCase()),
      current.exampleWord,
      {
        onStep: (idx) => setActiveSegIdx(idx),
        onBlend: () => {
          setActiveSegIdx(null);
          setBlendJoined(true);
        },
        onComplete: () => {
          onSoundHeard(current.id);
        },
      },
      audioSpeed
    );
  };

  const handleQuizChoice = async (chosenId: string) => {
    if (chosenId === current.id) {
      playSuccessChime();
      onSoundHeard(current.id);
      setQuizFeedback({
        status: 'correct',
        message: `Correct! "${current.exampleWord}" uses the ${current.pattern} pattern (${current.phoneme}).`,
      });
      await speakWord(current.exampleWord, audioSpeed);
    } else {
      playTryAgainTone();
      setQuizFeedback({
        status: 'retry',
        message: `Look closely at the highlighted letters in "${current.exampleWord}" and try again!`,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Stage Header & Pattern Selector */}
      <div className="rounded-3xl border-2 border-[#7DD3FC] bg-gradient-to-r from-[#E0F2FE] via-white to-[#F0FDFA] p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0D9488]">
              Stage {stage} · {meta.shortTitle}
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#0F172A]">{meta.title}</h2>
            <p className="text-sm text-[#475569]">
              <strong className="text-[#0F172A]">Objective:</strong> {meta.objective}
            </p>
          </div>
          <SpeakerButton
            mode="instruction"
            value={meta.teacherExplanation}
            label="Hear Teacher Guide"
            speed={audioSpeed}
            variant="amber"
            size="sm"
          />
        </div>

        <div className="rounded-2xl bg-white/85 border border-[#BAE6FD] p-4 text-sm text-[#334155] space-y-1.5">
          <p>
            <strong className="text-[#0F172A]">
              {mode === 'teacher' ? 'Teacher Explanation:' : 'Reading Tip:'}
            </strong>{' '}
            {meta.teacherExplanation}
          </p>
          {meta.multiSoundNote && (
            <p className="text-[#B45309] font-semibold flex items-start gap-1.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{meta.multiSoundNote}</span>
            </p>
          )}
        </div>

        {/* Pattern Buttons */}
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((item, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setBlendJoined(false);
                  setActiveSegIdx(null);
                  setQuizFeedback({ status: 'idle', message: '' });
                }}
                className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0F766E] border-b-4 shadow-sm'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0D9488]'
                }`}
              >
                {item.pattern}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Demonstration Card */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-6">
            {/* Pattern + Pronunciation Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl font-extrabold text-[#0D9488]">
                  {current.pattern}
                </span>
                <div>
                  <p className="text-lg font-bold text-[#7C3AED]">{current.phoneme}</p>
                  <p className="text-sm text-[#475569]">as in {current.exampleWord}</p>
                </div>
              </div>
            </div>

            <DualPhonicsAudioControls
              phonemeKey={current.phonemeKey}
              phonemeLabel={current.phoneme}
              exampleWord={current.exampleWord}
              wordSegments={segments}
              speed={audioSpeed}
              onPlayed={() => onSoundHeard(current.id)}
              compact
            />

            {/* Visual Demonstration Track */}
            <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] via-[#E0F2FE] to-[#FFFBEB] border-2 border-[#BAE6FD] p-6 space-y-5 text-center">
              <p className="text-xs font-bold text-[#64748B]">
                {isBlendStage
                  ? 'Blend Slide Demonstration (Both consonant sounds glide together)'
                  : isVowelHighlightStage
                  ? 'Vowel Team Colour Highlighting (Highlighted letters work as one vowel team)'
                  : 'Digraph / Trigraph Colour Highlighting (Team makes one sound together)'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 min-h-[112px]">
                {segments.map((seg, sIdx) => {
                  const isTarget = seg.toLowerCase() === cleanPattern;
                  const active = activeSegIdx === sIdx;
                  const offsetPx = blendJoined ? 0 : sIdx === 0 ? -8 : sIdx === segments.length - 1 ? 8 : 0;

                  return (
                    <button
                      key={`${current.id}-seg-${sIdx}`}
                      type="button"
                      onClick={() => playPhoneme(seg.toLowerCase(), audioSpeed)}
                      style={{ transform: `translateX(${offsetPx}px)` }}
                      className={`min-w-[74px] h-24 px-4 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer ${
                        active ? 'scale-110 ring-4 ring-[#0D9488]/30' : ''
                      } ${
                        isTarget
                          ? isVowelHighlightStage
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-[#CCFBF1] border-[#0D9488] text-[#0F766E]'
                          : 'bg-white border-[#CBD5E1] text-[#0F172A]'
                      }`}
                    >
                      <span className="font-display text-3xl sm:text-4xl font-extrabold">{seg}</span>
                      <span className="text-[11px] font-bold mt-1">
                        {isTarget ? meta.shortTitle : 'Sound'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleAnimateDemonstrate}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Step-by-Step Blend: {current.exampleWord}</span>
                </button>
              </div>
            </div>

            {/* Teacher Tip & Multi-Pronunciation Callout */}
            <div className="rounded-2xl bg-[#F0FDFA] border border-[#CCFBF1] p-5 space-y-3">
              <p className="text-sm sm:text-base text-[#1E293B]">
                <strong className="text-[#0F766E]">Tip:</strong> {current.teacherTip}
              </p>
              {current.multiPronunciationNote && (
                <p className="text-sm font-semibold text-[#B45309]">
                  Multiple Sounds: {current.multiPronunciationNote}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#64748B]">Example words (tap to hear):</span>
                {current.moreWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => speakWord(w, audioSpeed)}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#99F6E4] text-sm font-bold text-[#0F766E] hover:bg-[#CCFBF1] cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Illustration Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
              <div className="aspect-square">
                <PhonicsIllustration
                  illustrationKey={current.illustrationKey}
                  label={current.exampleWord}
                />
              </div>
              <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">Anchor Word</p>
                  <p className="font-display text-2xl font-bold text-[#0F172A]">
                    {current.exampleWord}
                  </p>
                </div>
                <SpeakerButton
                  mode="word"
                  value={current.exampleWord}
                  label="Hear"
                  speed={audioSpeed}
                  variant="secondary"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Spot-the-Pattern Exercise */}
        <div className="pt-6 border-t border-[#E2E8F0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Interactive Check: Which pattern spells the sound in &ldquo;{current.exampleWord}&rdquo;?
              </h3>
              <p className="text-sm text-[#475569]">Tap the matching spelling pattern below.</p>
            </div>
            <SpeakerButton
              mode="word"
              value={current.exampleWord}
              label={`Hear ${current.exampleWord}`}
              speed={audioSpeed}
              variant="purple"
              size="sm"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {patternOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleQuizChoice(opt.id)}
                className="min-w-[96px] min-h-[56px] px-6 py-3 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] hover:bg-white font-display text-2xl font-extrabold text-[#0F172A] cursor-pointer"
              >
                {opt.pattern}
              </button>
            ))}
          </div>

          {quizFeedback.status !== 'idle' && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-sm font-semibold inline-flex items-center gap-2 ${
                quizFeedback.status === 'correct'
                  ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                  : 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]'
              }`}
            >
              {quizFeedback.status === 'correct' && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
              <span>{quizFeedback.message}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stage Assessment */}
      <StageAssessmentCard
        stage={stage}
        questions={meta.assessment}
        audioSpeed={audioSpeed}
        passed={passed}
        onPassed={onPassed}
      />
    </div>
  );
};
