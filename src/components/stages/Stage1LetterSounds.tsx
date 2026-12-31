import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Sparkles,
  Star,
} from 'lucide-react';
import { STAGE1_LETTERS } from '../../data/phonicsData';
import { AudioSpeed, playPhoneme, playSuccessChime, playTryAgainTone, speakWord } from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { DualPhonicsAudioControls } from '../DualPhonicsAudioControls';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';

interface Stage1LetterSoundsProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  onSoundHeard: (letterId: string) => void;
}

const TILE_PASTELS = [
  'bg-[#CCFBF1] border-[#5EEAD4] text-[#0F766E]',
  'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]',
  'bg-[#FEF3C7] border-[#FCD34D] text-[#B45309]',
  'bg-[#F3E8FF] border-[#D8B4FE] text-[#6D28D9]',
  'bg-[#FFE4E6] border-[#FDA4AF] text-[#BE123C]',
];

export const Stage1LetterSounds: React.FC<Stage1LetterSoundsProps> = ({
  mode,
  audioSpeed,
  completedLessons,
  onCompleteLesson,
  onSoundHeard,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [boardZoom, setBoardZoom] = useState(false);
  const [justCelebrated, setJustCelebrated] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{ status: 'idle' | 'correct' | 'retry'; message: string }>({
    status: 'idle',
    message: '',
  });

  const current = STAGE1_LETTERS[selectedIndex];
  const isCompleted = completedLessons.includes(current.id);

  // Build deterministic 3-choice picture practice options for the active letter
  const practiceOptions = useMemo(() => {
    const distractors = STAGE1_LETTERS.filter((item) => item.id !== current.id).filter(
      (_, idx) => idx === (selectedIndex + 2) % 9 || idx === (selectedIndex + 5) % 9
    );
    const items = [current, ...distractors.slice(0, 2)];
    const shift = selectedIndex % 3;
    return [...items.slice(shift), ...items.slice(0, shift)];
  }, [current, selectedIndex]);

  const handleSelectLetter = (index: number) => {
    setSelectedIndex(index);
    setJustCelebrated(false);
    setQuizFeedback({ status: 'idle', message: '' });
  };

  const handlePracticeChoice = async (chosenId: string) => {
    if (chosenId === current.id) {
      playSuccessChime();
      onCompleteLesson(current.id);
      setJustCelebrated(true);
      setQuizFeedback({
        status: 'correct',
        message: `Super star! ${current.exampleWord} starts with ${current.phoneme}!`,
      });
      await speakWord(current.exampleWord, audioSpeed);
    } else {
      playTryAgainTone();
      setQuizFeedback({
        status: 'retry',
        message: `Listen closely to ${current.phoneme} and try another picture!`,
      });
      await playPhoneme(current.phonemeKey, audioSpeed);
    }
  };

  return (
    <div className="space-y-6">
      {/* Rainbow Letter Selector Bar */}
      <div className="rounded-3xl border-2 border-[#99F6E4] bg-gradient-to-r from-[#F0FDFA] via-white to-[#EFF6FF] p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0D9488]">
              Stage 1 · Letter Sounds (10 Starter Letters)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Pick a colourful letter to hear its sound!
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white px-4 py-2 rounded-2xl border border-[#CCFBF1] shadow-2xs">
            <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
            <span className="text-sm font-extrabold text-[#0F172A] tabular-nums">
              {STAGE1_LETTERS.filter((l) => completedLessons.includes(l.id)).length} / {STAGE1_LETTERS.length} Learned
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
          {STAGE1_LETTERS.map((item, idx) => {
            const active = idx === selectedIndex;
            const done = completedLessons.includes(item.id);
            const pastel = TILE_PASTELS[idx % TILE_PASTELS.length];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectLetter(idx)}
                className={`btn-tactile relative min-h-[56px] rounded-2xl font-display font-extrabold text-lg border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0F766E] border-b-4 shadow-md scale-105'
                    : done
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#4ADE80]'
                    : `${pastel} hover:scale-105`
                }`}
              >
                <span>
                  {item.uppercase}
                  {item.lowercase}
                </span>
                {done && !active && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] absolute top-1 right-1" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Redesigned Letter Lesson Stage */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-[#475569]">
            <span className="text-[#0D9488]">
              Lesson {selectedIndex + 1} of {STAGE1_LETTERS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#7C3AED]">
              {current.uppercase} says {current.phoneme}
            </span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#16A34A] inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
                  Star Earned!
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {mode === 'teacher' && (
              <button
                type="button"
                onClick={() => setBoardZoom(!boardZoom)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-bold text-[#0F172A] hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                {boardZoom ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{boardZoom ? 'Standard View' : 'Classroom Zoom'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSelectLetter((selectedIndex - 1 + STAGE1_LETTERS.length) % STAGE1_LETTERS.length)}
              aria-label="Previous letter"
              className="btn-tactile min-w-[44px] min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center hover:bg-[#E2E8F0] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectLetter((selectedIndex + 1) % STAGE1_LETTERS.length)}
              aria-label="Next letter"
              className="btn-tactile min-w-[44px] min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center hover:bg-[#E2E8F0] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Giant Colourful Letter Display + Tactile Audio Buttons */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] via-[#E0F2FE] to-[#FEF9C3] border-2 border-[#7DD3FC] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-center sm:text-left">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1]">
                  Tap Letter to Hear Sound
                </p>
                <div
                  className={`font-display font-extrabold tracking-tight leading-none mt-2 ${
                    boardZoom ? 'text-8xl sm:text-9xl' : 'text-7xl sm:text-8xl'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      playPhoneme(current.phonemeKey, audioSpeed);
                      onSoundHeard(current.id);
                    }}
                    className="btn-tactile inline-block px-4 py-2 rounded-3xl bg-white/80 border-2 border-[#5EEAD4] text-[#0F172A] hover:text-[#0D9488] cursor-pointer mr-3 shadow-xs"
                    title={`Tap to hear ${current.phoneme}`}
                  >
                    {current.uppercase}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPhoneme(current.phonemeKey, audioSpeed);
                      onSoundHeard(current.id);
                    }}
                    className="btn-tactile inline-block px-4 py-2 rounded-3xl bg-white/80 border-2 border-[#7DD3FC] text-[#0D9488] hover:text-[#0F766E] cursor-pointer shadow-xs"
                    title={`Tap to hear ${current.phoneme}`}
                  >
                    {current.lowercase}
                  </button>
                </div>
              </div>

              <div className="text-center sm:text-right bg-white/90 rounded-2xl border border-white px-5 py-4 shadow-2xs space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Pure Sound</p>
                <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#7C3AED]">
                  {current.phoneme}
                </p>
                <p className="text-sm font-bold text-[#0F172A]">
                  as in {current.exampleWord}
                </p>
              </div>
            </div>

            {/* Option A (Individual Sound), Option B (Sound in Word) & Replay */}
            <DualPhonicsAudioControls
              phonemeKey={current.phonemeKey}
              phonemeLabel={current.phoneme}
              exampleWord={current.exampleWord}
              letterForNameCompare={current.uppercase}
              showLetterNameContrast={mode === 'teacher'}
              speed={audioSpeed}
              onPlayed={() => onSoundHeard(current.id)}
            />

            {/* Explanation + Word Tiles */}
            <div className="rounded-3xl bg-[#F5F3FF] border-2 border-[#DDD6FE] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold text-[#5B21B6]">
                  {mode === 'teacher' ? 'Teacher Classroom Script' : 'How to Say This Sound'}
                </h3>
                <SpeakerButton
                  mode="instruction"
                  value={mode === 'teacher' ? current.teacherExplanation : current.mouthTip}
                  label="Hear Guide"
                  speed={audioSpeed}
                  variant="purple"
                  size="sm"
                />
              </div>
              <p className="text-base text-[#1E293B] leading-relaxed">
                {mode === 'teacher' ? current.teacherExplanation : current.mouthTip}
              </p>
              {mode === 'teacher' && (
                <p className="text-sm text-[#475569]">
                  <strong className="text-[#0F172A]">Mouth Cue:</strong> {current.mouthTip}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-extrabold text-[#6D28D9]">Tap any word tile:</span>
                {current.practiceWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => speakWord(w, audioSpeed)}
                    className="btn-tactile px-4 py-1.5 rounded-xl bg-white border-2 border-[#C4B5FD] text-sm font-extrabold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Big Picture Flashcard */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-2 border-[#FCD34D] bg-white overflow-hidden shadow-sm">
              <div className="aspect-square w-full bg-[#FFFBEB]">
                <PhonicsIllustration
                  illustrationKey={current.illustrationKey}
                  label={`${current.uppercase} for ${current.exampleWord}`}
                />
              </div>
              <div className="p-5 border-t border-[#FDE68A] bg-gradient-to-r from-[#FFFBEB] to-white flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                    Picture Word
                  </p>
                  <p className="font-display text-3xl font-extrabold text-[#0F172A]">
                    <span className="text-[#0D9488]">{current.exampleWord[0]}</span>
                    {current.exampleWord.slice(1)}
                  </p>
                </div>
                <SpeakerButton
                  mode="word"
                  value={current.exampleWord}
                  label="Hear Word"
                  speed={audioSpeed}
                  variant="amber"
                  size="md"
                  onPlayed={() => onSoundHeard(current.id)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Picture Practice + Star Celebration */}
        <div className="pt-6 border-t-2 border-[#F1F5F9] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
                Sound Hunt: Which picture starts with {current.phoneme}?
              </h3>
              <p className="text-sm text-[#475569]">{current.studentPrompt}</p>
            </div>
            <SpeakerButton
              mode="phoneme"
              value={current.phonemeKey}
              label={`Hear ${current.phoneme} again`}
              speed={audioSpeed}
              variant="purple"
              size="sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-2xl">
            {practiceOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePracticeChoice(opt.id)}
                className="btn-tactile group rounded-3xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] hover:bg-[#F0FDFA] p-3.5 transition-all cursor-pointer text-center space-y-2.5"
              >
                <div className="aspect-square rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white">
                  <PhonicsIllustration
                    illustrationKey={opt.illustrationKey}
                    label={opt.exampleWord}
                  />
                </div>
                <p className="font-display font-extrabold text-base sm:text-lg text-[#0F172A] group-hover:text-[#0D9488]">
                  {opt.exampleWord}
                </p>
              </button>
            ))}
          </div>

          {quizFeedback.status !== 'idle' && (
            <div
              role="status"
              className={`rounded-2xl px-5 py-4 text-sm sm:text-base font-extrabold inline-flex items-center gap-3 ${
                quizFeedback.status === 'correct'
                  ? 'bg-[#DCFCE7] text-[#166534] border-2 border-[#4ADE80] animate-tile-pop'
                  : 'bg-[#FEF3C7] text-[#92400E] border-2 border-[#FCD34D]'
              }`}
            >
              {quizFeedback.status === 'correct' ? (
                <Sparkles className={`w-5 h-5 text-[#16A34A] ${justCelebrated ? 'animate-star-pop' : ''}`} />
              ) : (
                <span>↺</span>
              )}
              <span>{quizFeedback.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
