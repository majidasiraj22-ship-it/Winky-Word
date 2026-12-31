import React, { useMemo, useState } from 'react';
import { Play, RotateCcw, Plus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CVC_WORDS } from '../../data/phonicsData';
import {
  AudioSpeed,
  playBlendingSequence,
  playPhoneme,
  playSuccessChime,
  playTryAgainTone,
  speakInstruction,
  speakWord,
} from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';

interface Stage2OralBlendingProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  wordsBlended: string[];
  onWordBlended: (wordId: string) => void;
}

export const Stage2OralBlending: React.FC<Stage2OralBlendingProps> = ({
  mode,
  audioSpeed,
  wordsBlended,
  onWordBlended,
}) => {
  const oralWords = CVC_WORDS.slice(0, 8);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeSoundIdx, setActiveSoundIdx] = useState<number | null>(null);
  const [isBlended, setIsBlended] = useState(false);
  const [isPlayingSeq, setIsPlayingSeq] = useState(false);
  const [guessStatus, setGuessStatus] = useState<'idle' | 'correct' | 'retry'>('idle');

  const current = oralWords[selectedIdx];

  const pictureChoices = useMemo(() => {
    const others = oralWords.filter((w) => w.id !== current.id);
    const picked = [current, others[selectedIdx % others.length], others[(selectedIdx + 3) % others.length]];
    const shift = selectedIdx % 3;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [current, oralWords, selectedIdx]);

  const handleSelectWord = (idx: number) => {
    setSelectedIdx(idx);
    setActiveSoundIdx(null);
    setIsBlended(false);
    setIsPlayingSeq(false);
    setGuessStatus('idle');
  };

  const handleJoinSounds = async () => {
    setIsPlayingSeq(true);
    setIsBlended(false);
    await playBlendingSequence(
      current.phonemes,
      current.word,
      {
        onStep: (step) => setActiveSoundIdx(step),
        onBlend: () => {
          setActiveSoundIdx(null);
          setIsBlended(true);
        },
        onComplete: () => {
          setIsPlayingSeq(false);
          onWordBlended(current.id);
        },
      },
      audioSpeed
    );
  };

  const handleGuessPicture = async (chosenId: string) => {
    if (chosenId === current.id) {
      playSuccessChime();
      setGuessStatus('correct');
      setIsBlended(true);
      onWordBlended(current.id);
      await speakWord(current.word, audioSpeed);
    } else {
      playTryAgainTone();
      setGuessStatus('retry');
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector */}
      <div className="rounded-3xl border-2 border-[#7DD3FC] bg-gradient-to-r from-[#E0F2FE] via-white to-[#F0FDFA] p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0284C7]">
              Stage 2 · Oral Blending
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Join spoken sounds to make a word
            </h2>
          </div>
          <p className="text-sm font-extrabold text-[#0369A1] bg-white px-4 py-1.5 rounded-2xl border border-[#BAE6FD] tabular-nums">
            {wordsBlended.length} Blended
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {oralWords.map((item, idx) => {
            const active = idx === selectedIdx;
            const done = wordsBlended.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectWord(idx)}
                className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  active
                    ? 'bg-[#0EA5E9] text-white border-[#0284C7] border-b-4 shadow-sm'
                    : done
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#4ADE80]'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0EA5E9]'
                }`}
              >
                <span>{item.phonemeLabels.join(' ')}</span>
                {done && !active && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Oral Blending Demonstration Board */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-2xl font-bold text-[#0F172A]">
              {current.phonemeLabels.join(' + ')} = {current.word}
            </h3>
            <p className="text-sm text-[#475569] mt-1">
              {mode === 'teacher'
                ? current.teacherNote
                : 'Tap each sound bubble, then press Join Sounds to hear the whole word!'}
            </p>
          </div>
          <SpeakerButton
            mode="instruction"
            value={current.teacherNote}
            label="Hear Tip"
            speed={audioSpeed}
            variant="amber"
            size="sm"
          />
        </div>

        {/* Individual Sound Bubbles -> Blended Word */}
        <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] via-[#E0F2FE] to-[#FEF9C3] border-2 border-[#BAE6FD] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 sm:gap-5">
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {current.phonemes.map((ph, idx) => {
                const highlighted = activeSoundIdx === idx;
                return (
                  <React.Fragment key={`${current.id}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSoundIdx(idx);
                        playPhoneme(ph, audioSpeed).then(() => setActiveSoundIdx(null));
                      }}
                      className={`min-w-[84px] min-h-[84px] sm:min-w-[96px] sm:min-h-[96px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-transform duration-200 cursor-pointer ${
                        highlighted
                          ? 'bg-[#0D9488] text-white border-[#0F766E] scale-110 shadow-md'
                          : isBlended
                          ? 'bg-[#CCFBF1] text-[#0F766E] border-[#14B8A6] translate-x-0'
                          : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0EA5E9]'
                      }`}
                    >
                      <span className="font-display text-2xl sm:text-3xl font-extrabold">
                        {current.phonemeLabels[idx]}
                      </span>
                      <span className="text-xs font-semibold opacity-80">Tap sound</span>
                    </button>
                    {idx < 2 && <Plus className="w-5 h-5 text-[#94A3B8] shrink-0" aria-hidden="true" />}
                  </React.Fragment>
                );
              })}
            </div>

            <ArrowRight className="w-7 h-7 text-[#0EA5E9] shrink-0 rotate-90 lg:rotate-0" aria-hidden="true" />

            {/* Complete Word Outcome Card */}
            <button
              type="button"
              onClick={() => speakWord(current.word, audioSpeed)}
              className={`min-w-[160px] min-h-[96px] px-6 py-4 rounded-2xl border-2 flex items-center gap-4 transition-all duration-200 cursor-pointer ${
                isBlended
                  ? 'bg-[#FEF3C7] border-[#F59E0B] scale-105 shadow-md'
                  : 'bg-white border-[#CBD5E1] hover:border-[#F59E0B]'
              }`}
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E2E8F0] shrink-0">
                <PhonicsIllustration
                  illustrationKey={current.illustrationKey}
                  label={current.word}
                />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-[#B45309]">Whole Word</p>
                <p className="font-display text-3xl font-extrabold text-[#0F172A]">{current.word}</p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <button
              type="button"
              onClick={handleJoinSounds}
              disabled={isPlayingSeq}
              className="min-h-[50px] px-7 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-70 text-white font-bold text-base inline-flex items-center gap-2.5 transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-5 h-5" aria-hidden="true" />
              <span>{isPlayingSeq ? 'Blending Sounds...' : 'Join Sounds Together'}</span>
            </button>

            <SpeakerButton
              mode="word"
              value={current.word}
              label={`Say ${current.word}`}
              speed={audioSpeed}
              variant="secondary"
              size="lg"
            />

            <button
              type="button"
              onClick={() => {
                setActiveSoundIdx(null);
                setIsBlended(false);
              }}
              className="min-h-[50px] px-5 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] font-semibold text-base hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Listening Activity */}
        <div className="pt-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-lg font-bold text-[#0F172A]">
                Listen &amp; Blend Challenge
              </h4>
              <p className="text-sm text-[#475569]">
                Listen to the 3 sounds, blend them in your head, and tap the matching picture!
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                playBlendingSequence(current.phonemes, '', {}, audioSpeed).then((completed) => {
                  if (completed) {
                    speakInstruction('Which picture matches those sounds?', audioSpeed);
                  }
                })
              }
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F3E8FF] text-[#6D28D9] border border-[#D8B4FE] font-semibold text-sm hover:bg-[#E9D5FF] cursor-pointer"
            >
              Hear Clue Sounds Only
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-2xl">
            {pictureChoices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleGuessPicture(choice.id)}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0EA5E9] hover:bg-white p-3 transition-all cursor-pointer space-y-2 text-center"
              >
                <div className="aspect-square rounded-xl overflow-hidden border border-[#E2E8F0]">
                  <PhonicsIllustration
                    illustrationKey={choice.illustrationKey}
                    label={choice.word}
                  />
                </div>
                <p className="font-display font-bold text-base text-[#0F172A]">{choice.word}</p>
              </button>
            ))}
          </div>

          {guessStatus !== 'idle' && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-sm font-semibold inline-flex items-center gap-2 ${
                guessStatus === 'correct'
                  ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                  : 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]'
              }`}
            >
              <span>{guessStatus === 'correct' ? '✓' : '↺'}</span>
              <span>
                {guessStatus === 'correct'
                  ? `Awesome! ${current.phonemeLabels.join(' + ')} blends into ${current.word}!`
                  : 'Almost! Tap Join Sounds Together to listen one more time.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
