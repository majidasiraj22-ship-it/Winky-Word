import React, { useState } from 'react';
import { Play, Eye, EyeOff, RotateCcw, CheckCircle2 } from 'lucide-react';
import { CVC_WORDS } from '../../data/phonicsData';
import { AudioSpeed, playBlendingSequence, playPhoneme, speakWord } from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';

interface Stage3CvcWordsProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  wordsBlended: string[];
  onWordBlended: (wordId: string) => void;
}

export const Stage3CvcWords: React.FC<Stage3CvcWordsProps> = ({
  mode,
  audioSpeed,
  wordsBlended,
  onWordBlended,
}) => {
  const cvcList = CVC_WORDS.slice(0, 12);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [mergeProgress, setMergeProgress] = useState(0); // 0 = apart, 100 = joined word
  const [activeTileIdx, setActiveTileIdx] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hidePicture, setHidePicture] = useState(false);

  const current = cvcList[selectedIdx];

  const handleSelectWord = (idx: number) => {
    setSelectedIdx(idx);
    setMergeProgress(0);
    setActiveTileIdx(null);
    setIsAnimating(false);
  };

  const handleSlideAndBlend = async () => {
    setIsAnimating(true);
    setMergeProgress(0);
    await playBlendingSequence(
      current.phonemes,
      current.word,
      {
        onStep: (idx) => setActiveTileIdx(idx),
        onBlend: () => {
          setActiveTileIdx(null);
          setMergeProgress(100);
        },
        onComplete: () => {
          setIsAnimating(false);
          onWordBlended(current.id);
        },
      },
      audioSpeed
    );
  };

  // Calculate smooth horizontal transform offsets based on mergeProgress (0 -> 100)
  const spreadPx = Math.round(((100 - mergeProgress) / 100) * 38);

  return (
    <div className="space-y-6">
      {/* CVC Word Picker */}
      <div className="rounded-3xl border-2 border-[#FCD34D] bg-gradient-to-r from-[#FFFBEB] via-white to-[#F0FDFA] p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#B45309]">
              Stage 3 · CVC Words (Consonant · Vowel · Consonant)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Slide letters together to read a word
            </h2>
          </div>
          <p className="text-sm font-extrabold text-[#B45309] bg-white px-4 py-1.5 rounded-2xl border border-[#FDE68A] tabular-nums">
            {wordsBlended.length} Words Blended
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {cvcList.map((item, idx) => {
            const active = idx === selectedIdx;
            const done = wordsBlended.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectWord(idx)}
                className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#F59E0B] text-white border-[#D97706] border-b-4 shadow-sm'
                    : done
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#4ADE80]'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#F59E0B]'
                }`}
              >
                <span>{item.word}</span>
                {done && !active && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated CVC Blending Stage */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-2xl font-bold text-[#0F172A]">
              Word Builder: {current.word}
            </h3>
            <p className="text-sm text-[#475569] mt-1">{current.sentence}</p>
          </div>

          {mode === 'teacher' && (
            <button
              type="button"
              onClick={() => setHidePicture(!hidePicture)}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer"
            >
              {hidePicture ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{hidePicture ? 'Reveal Picture' : 'Hide Picture (Decode First)'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Animated Letter Slide Track */}
          <div className="lg:col-span-8 rounded-3xl bg-gradient-to-br from-[#FFFBEB] via-[#F0FDFA] to-[#E0F2FE] border-2 border-[#7DD3FC] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-center min-h-[140px]">
              <div className="flex items-center justify-center">
                {current.letters.map((letter, idx) => {
                  const isVowel = idx === 1;
                  const roleLabel = isVowel ? 'Vowel' : 'Consonant';
                  const offsetX = idx === 0 ? -spreadPx : idx === 2 ? spreadPx : 0;
                  const active = activeTileIdx === idx;

                  return (
                    <button
                      key={`${current.id}-tile-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveTileIdx(idx);
                        playPhoneme(current.phonemes[idx], audioSpeed).then(() =>
                          setActiveTileIdx(null)
                        );
                      }}
                      style={{ transform: `translateX(${offsetX}px)` }}
                      className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-2 flex flex-col items-center justify-center transition-transform duration-500 ease-out cursor-pointer mx-0.5 ${
                        active ? 'scale-110 ring-4 ring-[#0D9488]/30 z-10' : ''
                      } ${
                        isVowel
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                          : 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1]'
                      }`}
                    >
                      <span className="font-display text-4xl sm:text-5xl font-extrabold">
                        {letter}
                      </span>
                      <span className="text-[11px] font-bold mt-1">
                        {current.phonemeLabels[idx]} · {roleLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Manual Slide Control */}
            <div className="max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
                <span>Separated Sounds (0%)</span>
                <span className="text-[#0D9488] tabular-nums">Joined: {mergeProgress}%</span>
                <span>Whole Word (100%)</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={mergeProgress}
                aria-label="Slide letters together to blend word"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMergeProgress(val);
                  if (val === 100) {
                    speakWord(current.word, audioSpeed);
                    onWordBlended(current.id);
                  }
                }}
                className="w-full accent-[#0D9488] cursor-pointer h-3"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSlideAndBlend}
                disabled={isAnimating}
                className="min-h-[50px] px-7 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-70 text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
              >
                <Play className="w-5 h-5" aria-hidden="true" />
                <span>{isAnimating ? 'Sliding Together...' : 'Slide Together & Read'}</span>
              </button>

              <SpeakerButton
                mode="word"
                value={current.word}
                label={`Hear ${current.word}`}
                speed={audioSpeed}
                variant="secondary"
                size="lg"
              />

              <button
                type="button"
                onClick={() => setMergeProgress(0)}
                className="min-h-[50px] px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] font-semibold text-base hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Separate</span>
              </button>
            </div>
          </div>

          {/* Right Picture & Sentence Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
              <div className="aspect-square w-full relative">
                {hidePicture ? (
                  <div className="w-full h-full bg-[#F1F5F9] flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <p className="font-display text-2xl font-bold text-[#0F172A]">
                      Read the word first!
                    </p>
                    <button
                      type="button"
                      onClick={() => setHidePicture(false)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-sm font-semibold cursor-pointer"
                    >
                      Reveal Picture
                    </button>
                  </div>
                ) : (
                  <PhonicsIllustration
                    illustrationKey={current.illustrationKey}
                    label={current.word}
                  />
                )}
              </div>
              <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#334155]">{current.sentence}</p>
                <SpeakerButton
                  mode="instruction"
                  value={current.sentence}
                  label="Read"
                  speed={audioSpeed}
                  variant="amber"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
