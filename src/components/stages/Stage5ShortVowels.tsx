import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { SHORT_VOWELS, VOWEL_SORT_CARDS } from '../../data/phonicsData';
import { AudioSpeed, playPhoneme, playSuccessChime, playTryAgainTone, speakWord } from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { DualPhonicsAudioControls } from '../DualPhonicsAudioControls';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';

interface Stage5ShortVowelsProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  vowelsSorted: string[];
  onVowelSorted: (cardId: string) => void;
}

export const Stage5ShortVowels: React.FC<Stage5ShortVowelsProps> = ({
  mode,
  audioSpeed,
  vowelsSorted,
  onVowelSorted,
}) => {
  const [selectedVowelIdx, setSelectedVowelIdx] = useState(0);
  const [sortIndex, setSortIndex] = useState(0);
  const [sortFeedback, setSortFeedback] = useState<{ status: 'idle' | 'correct' | 'retry'; message: string }>({
    status: 'idle',
    message: '',
  });
  const [sortedMap, setSortedMap] = useState<Record<string, 'A' | 'E' | 'I' | 'O' | 'U'>>({});

  const currentVowel = SHORT_VOWELS[selectedVowelIdx];
  const activeSortCard = VOWEL_SORT_CARDS[sortIndex % VOWEL_SORT_CARDS.length];
  const sortedCount = Object.keys(sortedMap).length;

  const handleSortPick = async (basketVowel: 'A' | 'E' | 'I' | 'O' | 'U') => {
    if (basketVowel === activeSortCard.vowel) {
      playSuccessChime();
      onVowelSorted(activeSortCard.id);
      setSortedMap((prev) => ({ ...prev, [activeSortCard.id]: basketVowel }));
      setSortFeedback({
        status: 'correct',
        message: `Spot on! "${activeSortCard.word}" has the Short ${basketVowel} sound!`,
      });
      await speakWord(activeSortCard.word, audioSpeed);
      setTimeout(() => {
        setSortIndex((prev) => (prev + 1) % VOWEL_SORT_CARDS.length);
      }, 650);
    } else {
      playTryAgainTone();
      setSortFeedback({
        status: 'retry',
        message: `Listen closely to the middle vowel in "${activeSortCard.word}" and try another basket.`,
      });
      await speakWord(activeSortCard.word, audioSpeed);
    }
  };

  return (
    <div className="space-y-6">
      {/* Vowel Selector */}
      <div className="rounded-3xl border-2 border-[#5EEAD4] bg-gradient-to-r from-[#F0FDFA] via-white to-[#FFFBEB] p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0D9488]">
              Stage 5 · Short Vowels (A, E, I, O, U)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Explore every short vowel sound and sort words
            </h2>
          </div>
          <p className="text-sm font-extrabold text-[#0F766E] bg-white px-4 py-1.5 rounded-2xl border border-[#CCFBF1] tabular-nums">
            {vowelsSorted.length} / {VOWEL_SORT_CARDS.length} Sorted
          </p>
        </div>

        <div className="grid grid-cols-5 gap-2.5">
          {SHORT_VOWELS.map((v, idx) => {
            const active = idx === selectedVowelIdx;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedVowelIdx(idx);
                  playPhoneme(v.phonemeKey, audioSpeed);
                }}
                className={`btn-tactile min-h-[64px] rounded-2xl font-display font-extrabold border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0F766E] border-b-4 shadow-md scale-105'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0D9488]'
                }`}
              >
                <span className="text-xl sm:text-2xl">
                  {v.vowel} {v.lowercase}
                </span>
                <span className={`text-xs ${active ? 'text-white/90' : 'text-[#64748B]'}`}>
                  {v.phoneme}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Short Vowel Lesson */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-display text-6xl sm:text-7xl font-extrabold text-[#0D9488]">
                {currentVowel.vowel} {currentVowel.lowercase}
              </span>
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A]">
                  Short {currentVowel.vowel} · {currentVowel.phoneme}
                </h3>
                <p className="text-sm font-semibold text-[#7C3AED]">
                  Anchor Picture: {currentVowel.anchorWord}
                </p>
              </div>
            </div>

            <p className="text-base text-[#334155] leading-relaxed">
              {mode === 'teacher' ? currentVowel.teacherScript : currentVowel.mouthTip}
            </p>
            {mode === 'teacher' && (
              <p className="text-sm text-[#475569]">
                <strong className="text-[#0F172A]">Mouth Cue:</strong> {currentVowel.mouthTip}
              </p>
            )}

            <DualPhonicsAudioControls
              phonemeKey={currentVowel.phonemeKey}
              phonemeLabel={currentVowel.phoneme}
              exampleWord={currentVowel.anchorWord}
              letterForNameCompare={currentVowel.vowel}
              showLetterNameContrast={mode === 'teacher'}
              speed={audioSpeed}
            />

            {/* 4 Word Family Examples */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {currentVowel.examples.map((ex) => (
                <button
                  key={ex.word}
                  type="button"
                  onClick={() => speakWord(ex.word, audioSpeed)}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] hover:bg-white p-3 text-center space-y-2 transition-colors cursor-pointer"
                >
                  <div className="aspect-square rounded-xl overflow-hidden border border-[#E2E8F0]">
                    <PhonicsIllustration illustrationKey={ex.illustrationKey} label={ex.word} />
                  </div>
                  <p className="font-display font-bold text-base text-[#0F172A]">{ex.word}</p>
                  <p className="text-xs text-[#64748B]">{ex.phonemeLabels.join(' ')}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
              <div className="aspect-square w-full">
                <PhonicsIllustration
                  illustrationKey={currentVowel.illustrationKey}
                  label={currentVowel.anchorWord}
                />
              </div>
              <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
                <span className="font-display text-xl font-bold text-[#0F172A]">
                  {currentVowel.anchorWord}
                </span>
                <SpeakerButton
                  mode="instruction"
                  value={currentVowel.teacherScript}
                  label="Hear Example"
                  speed={audioSpeed}
                  variant="amber"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Short Vowel Sorting Exercise */}
        <div className="pt-6 border-t border-[#E2E8F0] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Short Vowel Sorting Exercise
              </h3>
              <p className="text-sm text-[#475569]">
                Listen to the picture word and tap the Short Vowel basket where it belongs!
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#0D9488] tabular-nums">
                Sorted: {sortedCount} / {VOWEL_SORT_CARDS.length}
              </span>
              {sortedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSortedMap({});
                    setSortIndex(0);
                    setSortFeedback({ status: 'idle', message: '' });
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Sort</span>
                </button>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] via-[#EFF6FF] to-[#FFFBEB] border-2 border-[#99F6E4] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Word Card to Sort */}
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-3 bg-white rounded-2xl border border-[#E2E8F0] p-4">
              <div className="w-36 h-36 rounded-xl overflow-hidden border border-[#E2E8F0]">
                <PhonicsIllustration
                  illustrationKey={activeSortCard.illustrationKey}
                  label={activeSortCard.word}
                />
              </div>
              <p className="font-display text-3xl font-extrabold text-[#0F172A]">
                {activeSortCard.word}
              </p>
              <SpeakerButton
                mode="word"
                value={activeSortCard.word}
                label={`Hear "${activeSortCard.word}"`}
                speed={audioSpeed}
                variant="secondary"
                size="sm"
              />
            </div>

            {/* 5 Vowel Baskets */}
            <div className="md:col-span-8 space-y-4">
              <p className="text-sm font-semibold text-[#334155]">
                Tap the matching Short Vowel basket:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {SHORT_VOWELS.map((v) => {
                  const wordsInBasket = VOWEL_SORT_CARDS.filter((c) => sortedMap[c.id] === v.vowel);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSortPick(v.vowel)}
                      className="min-h-[108px] rounded-2xl bg-white border-2 border-[#CBD5E1] hover:border-[#0D9488] p-3 flex flex-col items-center justify-between transition-all cursor-pointer active:scale-95"
                    >
                      <div className="text-center">
                        <span className="font-display text-3xl font-extrabold text-[#0D9488]">
                          {v.vowel}
                        </span>
                        <p className="text-xs font-semibold text-[#64748B]">{v.phoneme}</p>
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] min-h-[18px] flex items-center gap-1">
                        {wordsInBasket.length > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[#059669]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            {wordsInBasket.map((w) => w.word).join(', ')}
                          </span>
                        ) : (
                          <span className="text-[#94A3B8]">Tap</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {sortFeedback.status !== 'idle' && (
                <div
                  role="status"
                  className={`rounded-xl px-4 py-3 text-sm font-semibold inline-flex items-center gap-2 ${
                    sortFeedback.status === 'correct'
                      ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                      : 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]'
                  }`}
                >
                  <span>{sortFeedback.status === 'correct' ? '✓' : '↺'}</span>
                  <span>{sortFeedback.message}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
