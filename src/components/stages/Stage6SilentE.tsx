import React, { useState } from 'react';
import { Sparkles, RotateCcw, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PHASE2_STAGE_META, SILENT_E_PAIRS } from '../../data/phase2PhonicsData';
import {
  AudioSpeed,
  playBlendingSequence,
  playSuccessChime,
  speakWord,
} from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';
import { StageAssessmentCard } from './StageAssessmentCard';

interface Stage6SilentEProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  passed: boolean;
  onPassed: (stage: number) => void;
  onWordBlended: (wordId: string) => void;
}

export const Stage6SilentE: React.FC<Stage6SilentEProps> = ({
  mode,
  audioSpeed,
  passed,
  onPassed,
  onWordBlended,
}) => {
  const meta = PHASE2_STAGE_META[6];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [silentEActive, setSilentEActive] = useState(false);
  const [exploredPairs, setExploredPairs] = useState<string[]>([]);

  const current = SILENT_E_PAIRS[selectedIdx];
  const activeWord = silentEActive ? current.longWord : current.shortWord;
  const baseLetters = current.shortWord.split('');

  const handleToggleSilentE = async (nextActive: boolean) => {
    setSilentEActive(nextActive);
    if (nextActive) {
      playSuccessChime();
      onWordBlended(current.id);
      if (!exploredPairs.includes(current.id)) {
        setExploredPairs((prev) => [...prev, current.id]);
      }
      await speakWord(current.longWord, audioSpeed);
    } else {
      await speakWord(current.shortWord, audioSpeed);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Objectives */}
      <div className="rounded-3xl border-2 border-[#D8B4FE] bg-gradient-to-r from-[#F5F3FF] via-white to-[#FDF2F8] p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Stage 6 · Vowel-Consonant-E (VCe)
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

        <div className="rounded-2xl bg-white/85 border border-[#EDE9FE] p-4 text-sm text-[#334155] space-y-1">
          <p>
            <strong className="text-[#0F172A]">
              {mode === 'teacher' ? 'Teacher Explanation:' : 'How Silent E Works:'}
            </strong>{' '}
            {meta.teacherExplanation}
          </p>
          {meta.multiSoundNote && (
            <p className="text-[#6D28D9] font-semibold">{meta.multiSoundNote}</p>
          )}
        </div>

        {/* Pair Selector */}
        <div className="flex flex-wrap gap-2 pt-1">
          {SILENT_E_PAIRS.map((pair, idx) => {
            const active = idx === selectedIdx;
            const done = exploredPairs.includes(pair.id);
            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setSilentEActive(false);
                }}
                className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-sm sm:text-base border-2 cursor-pointer inline-flex items-center gap-2 ${
                  active
                    ? 'bg-[#7C3AED] text-white border-[#6D28D9] border-b-4 shadow-sm'
                    : done
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#4ADE80]'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#7C3AED]'
                }`}
              >
                <span>
                  {pair.shortWord} <ArrowRight className="w-3.5 h-3.5 inline" aria-hidden="true" />{' '}
                  {pair.longWord}
                </span>
                {done && !active && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Silent E Transformation Stage */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-3xl bg-gradient-to-br from-[#F5F3FF] via-[#FDF2F8] to-[#FFFBEB] border-2 border-[#DDD6FE] p-6 sm:p-10 text-center space-y-6">
              {/* Animated Letter Tiles */}
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                {baseLetters.map((ch, idx) => {
                  const isVowel = idx === 1;
                  return (
                    <div
                      key={idx}
                      className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 ${
                        isVowel && silentEActive
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309] scale-110 shadow-md'
                          : isVowel
                          ? 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1]'
                          : 'bg-white border-[#CBD5E1] text-[#0F172A]'
                      }`}
                    >
                      <span className="font-display text-4xl sm:text-5xl font-extrabold">{ch}</span>
                      <span className="text-xs font-bold mt-1">
                        {isVowel
                          ? silentEActive
                            ? `Long ${current.longVowelSound}`
                            : `Short ${current.shortVowel}`
                          : 'Consonant'}
                      </span>
                    </div>
                  );
                })}

                {/* Sliding Silent E Tile */}
                <div
                  className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 ${
                    silentEActive
                      ? 'bg-[#7C3AED] border-[#6D28D9] text-white scale-105 opacity-100 translate-x-0 shadow-md'
                      : 'bg-white/40 border-dashed border-[#CBD5E1] text-[#94A3B8] opacity-60 translate-x-3'
                  }`}
                >
                  <span className="font-display text-4xl sm:text-5xl font-extrabold">E</span>
                  <span className="text-xs font-bold mt-1">
                    {silentEActive ? 'Silent!' : 'Add e'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#64748B]">
                  {silentEActive
                    ? 'Silent E makes the vowel say its long letter name!'
                    : 'Without E, the vowel stays short.'}
                </p>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                  {activeWord}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleSilentE(!silentEActive)}
                  className={`min-h-[50px] px-7 py-3 rounded-xl font-bold text-base inline-flex items-center gap-2 transition-transform active:scale-95 cursor-pointer ${
                    silentEActive
                      ? 'bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] hover:bg-[#E2E8F0]'
                      : 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
                  }`}
                >
                  {silentEActive ? (
                    <>
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Remove Silent E ({current.shortWord})</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                      <span>Add Silent E ({current.longWord})</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    playBlendingSequence(
                      silentEActive ? current.longPhonemes : current.shortPhonemes,
                      activeWord,
                      {},
                      audioSpeed
                    )
                  }
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-base cursor-pointer"
                >
                  Sound Out {activeWord}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
              <div className="aspect-square">
                <PhonicsIllustration
                  illustrationKey={current.illustrationKey}
                  label={current.longWord}
                />
              </div>
              <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                <p className="text-sm font-medium text-[#334155]">{current.sentence}</p>
                <div className="flex flex-wrap gap-2">
                  <SpeakerButton
                    mode="word"
                    value={current.shortWord}
                    label={current.shortWord}
                    speed={audioSpeed}
                    variant="secondary"
                    size="sm"
                  />
                  <SpeakerButton
                    mode="word"
                    value={current.longWord}
                    label={current.longWord}
                    speed={audioSpeed}
                    variant="primary"
                    size="sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Short Assessment */}
      <StageAssessmentCard
        stage={6}
        questions={meta.assessment}
        audioSpeed={audioSpeed}
        passed={passed}
        onPassed={onPassed}
      />
    </div>
  );
};
