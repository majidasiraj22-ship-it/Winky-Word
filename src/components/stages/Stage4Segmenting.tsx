import React, { useMemo, useState } from 'react';
import { RotateCcw, CheckCircle2, Volume2 } from 'lucide-react';
import { CVC_WORDS } from '../../data/phonicsData';
import {
  AudioSpeed,
  playBlendingSequence,
  playPhoneme,
  playSuccessChime,
  playTileTap,
  playTryAgainTone,
} from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';

interface Stage4SegmentingProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  wordsSegmented: string[];
  onWordSegmented: (wordId: string) => void;
}

export const Stage4Segmenting: React.FC<Stage4SegmentingProps> = ({
  mode,
  audioSpeed,
  wordsSegmented,
  onWordSegmented,
}) => {
  // Prioritize MAP first since prompt gives example MAP = /m/ /a/ /p/
  const segmentWords = useMemo(() => {
    const mapIdx = CVC_WORDS.findIndex((w) => w.word === 'MAP');
    if (mapIdx <= 0) return CVC_WORDS.slice(0, 10);
    return [CVC_WORDS[mapIdx], ...CVC_WORDS.filter((_, i) => i !== mapIdx).slice(0, 9)];
  }, []);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [boxMode, setBoxMode] = useState<'letters' | 'counters'>('letters');
  const [placedLetters, setPlacedLetters] = useState<Array<string | null>>([null, null, null]);
  const [placedCounters, setPlacedCounters] = useState<boolean[]>([false, false, false]);
  const [feedback, setFeedback] = useState<{ status: 'idle' | 'correct' | 'retry'; message: string }>({
    status: 'idle',
    message: '',
  });

  const current = segmentWords[selectedIdx];

  // Deterministic letter bank: the 3 target letters + 2 distractor letters
  const letterBank = useMemo(() => {
    const extras = ['B', 'R', 'L', 'T', 'S', 'M', 'P', 'N', 'D'].filter(
      (ch) => !current.letters.includes(ch)
    );
    const pool = [...current.letters, extras[selectedIdx % extras.length], extras[(selectedIdx + 2) % extras.length]];
    // Deterministic shuffle
    return [...pool].sort((a, b) => ((a.charCodeAt(0) + selectedIdx) % 7) - ((b.charCodeAt(0) + selectedIdx) % 7));
  }, [current, selectedIdx]);

  const handleSelectWord = (idx: number) => {
    setSelectedIdx(idx);
    setPlacedLetters([null, null, null]);
    setPlacedCounters([false, false, false]);
    setFeedback({ status: 'idle', message: '' });
  };

  const handleTapLetterBank = (letter: string) => {
    playTileTap();
    const nextEmptyIdx = placedLetters.findIndex((slot) => slot === null);
    if (nextEmptyIdx === -1) return;

    const updated = [...placedLetters];
    updated[nextEmptyIdx] = letter;
    setPlacedLetters(updated);

    // Play the phoneme of the letter tapped if it matches, or crisp letter sound
    playPhoneme(letter.toLowerCase(), audioSpeed);

    if (updated.every((slot) => slot !== null)) {
      const built = updated.join('');
      if (built === current.word) {
        playSuccessChime();
        onWordSegmented(current.id);
        setFeedback({
          status: 'correct',
          message: `Great segmenting! ${current.word} = ${current.phonemeLabels.join(' ')}.`,
        });
      } else {
        playTryAgainTone();
        setFeedback({
          status: 'retry',
          message: `You spelled "${built}". Tap a box to clear it and listen to each sound again.`,
        });
      }
    } else {
      setFeedback({ status: 'idle', message: '' });
    }
  };

  const handleClearBox = (boxIdx: number) => {
    if (boxMode === 'letters') {
      const updated = [...placedLetters];
      updated[boxIdx] = null;
      setPlacedLetters(updated);
      setFeedback({ status: 'idle', message: '' });
    } else {
      const updated = [...placedCounters];
      updated[boxIdx] = !updated[boxIdx];
      setPlacedCounters(updated);
      if (updated[boxIdx]) {
        playPhoneme(current.phonemes[boxIdx], audioSpeed);
        if (updated.every(Boolean)) {
          playSuccessChime();
          onWordSegmented(current.id);
          setFeedback({
            status: 'correct',
            message: `3 sounds segmented! ${current.word} has 3 sounds: ${current.phonemeLabels.join(' ')}.`,
          });
        }
      } else {
        setFeedback({ status: 'idle', message: '' });
      }
    }
  };

  const handleDropIntoBox = (boxIdx: number, letter: string) => {
    playTileTap();
    const updated = [...placedLetters];
    updated[boxIdx] = letter;
    setPlacedLetters(updated);
    playPhoneme(letter.toLowerCase(), audioSpeed);

    if (updated.every((s) => s !== null)) {
      const built = updated.join('');
      if (built === current.word) {
        playSuccessChime();
        onWordSegmented(current.id);
        setFeedback({
          status: 'correct',
          message: `Great segmenting! ${current.word} = ${current.phonemeLabels.join(' ')}.`,
        });
      } else {
        playTryAgainTone();
        setFeedback({
          status: 'retry',
          message: `You placed "${built}". Tap a box to fix it and listen again.`,
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Word Picker */}
      <div className="rounded-3xl border-2 border-[#D8B4FE] bg-gradient-to-r from-[#F5F3FF] via-white to-[#FDF2F8] p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Stage 4 · Segmenting (Sound Boxes)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Break a word into separate sounds
            </h2>
          </div>
          <p className="text-sm font-extrabold text-[#6D28D9] bg-white px-4 py-1.5 rounded-2xl border border-[#DDD6FE] tabular-nums">
            {wordsSegmented.length} Segmented
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {segmentWords.map((item, idx) => {
            const active = idx === selectedIdx;
            const done = wordsSegmented.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectWord(idx)}
                className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#7C3AED] text-white border-[#6D28D9] border-b-4 shadow-sm'
                    : done
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#4ADE80]'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#7C3AED]'
                }`}
              >
                <span>{item.word}</span>
                {done && !active && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Sound Boxes */}
      <div className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#E2E8F0] shrink-0">
              <PhonicsIllustration illustrationKey={current.illustrationKey} label={current.word} />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#0F172A]">
                {current.word} = {current.phonemeLabels.join(' ')}
              </h3>
              <p className="text-sm text-[#475569]">
                {mode === 'teacher'
                  ? 'Model stretching the word slowly and pushing one counter or letter into each sound box.'
                  : 'Listen to the word and place each sound into its own box!'}
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] self-start"
            role="group"
            aria-label="Sound box mode"
          >
            <button
              type="button"
              onClick={() => {
                setBoxMode('letters');
                setFeedback({ status: 'idle', message: '' });
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                boxMode === 'letters' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
              }`}
            >
              Letter Tiles
            </button>
            <button
              type="button"
              onClick={() => {
                setBoxMode('counters');
                setFeedback({ status: 'idle', message: '' });
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                boxMode === 'counters' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
              }`}
            >
              Sound Counters
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SpeakerButton
            mode="word"
            value={current.word}
            label={`Hear Word: ${current.word}`}
            speed={audioSpeed}
            variant="primary"
            size="md"
          />
          <button
            type="button"
            onClick={() => playBlendingSequence(current.phonemes, current.word, {}, audioSpeed)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F3E8FF] text-[#6D28D9] border border-[#D8B4FE] font-semibold text-base hover:bg-[#E9D5FF] inline-flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Break Into 3 Sounds</span>
          </button>
        </div>

        {/* 3 Elkonin Sound Boxes */}
        <div className="rounded-3xl bg-gradient-to-br from-[#F5F3FF] via-[#FDF2F8] to-[#F0FDFA] border-2 border-[#DDD6FE] p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto">
            {[0, 1, 2].map((boxIdx) => {
              const letterVal = placedLetters[boxIdx];
              const counterActive = placedCounters[boxIdx];
              const boxLabel = boxIdx === 0 ? '1st Sound' : boxIdx === 1 ? 'Middle Sound' : 'Last Sound';

              return (
                <div key={boxIdx} className="space-y-2 text-center">
                  <p className="text-xs font-semibold text-[#64748B]">{boxLabel}</p>
                  <button
                    type="button"
                    onClick={() => handleClearBox(boxIdx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dropped = e.dataTransfer.getData('text/plain');
                      if (dropped && boxMode === 'letters') {
                        handleDropIntoBox(boxIdx, dropped);
                      }
                    }}
                    className={`w-full h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                      boxMode === 'letters'
                        ? letterVal
                          ? 'bg-white border-[#7C3AED] shadow-xs animate-tile-pop'
                          : 'bg-white/70 border-dashed border-[#94A3B8] hover:border-[#7C3AED]'
                        : counterActive
                        ? 'bg-[#CCFBF1] border-[#0D9488]'
                        : 'bg-white/70 border-dashed border-[#94A3B8] hover:border-[#0D9488]'
                    }`}
                  >
                    {boxMode === 'letters' ? (
                      letterVal ? (
                        <>
                          <span className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A]">
                            {letterVal}
                          </span>
                          <span className="text-xs text-[#64748B] mt-1">Tap to clear</span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-[#94A3B8] px-2">
                          Drop or tap letter
                        </span>
                      )
                    ) : counterActive ? (
                      <div className="flex flex-col items-center gap-1.5 animate-tile-pop">
                        <div className="w-14 h-14 rounded-full bg-[#0D9488] border-4 border-white shadow-sm flex items-center justify-center text-white font-display font-bold text-lg">
                          {current.phonemeLabels[boxIdx]}
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[#94A3B8] px-2">
                        Tap to place counter
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => playPhoneme(current.phonemes[boxIdx], audioSpeed)}
                    className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Hint {boxIdx + 1}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Letter Bank (in Letters Mode) */}
          {boxMode === 'letters' && (
            <div className="space-y-3 text-center">
              <p className="text-sm font-semibold text-[#475569]">
                Tap or drag letters into the sound boxes above:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {letterBank.map((ch, idx) => (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', ch)}
                    onClick={() => handleTapLetterBank(ch)}
                    className="w-16 h-16 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] border-2 border-[#F59E0B] font-display text-3xl font-extrabold text-[#92400E] transition-transform active:scale-95 cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                setPlacedLetters([null, null, null]);
                setPlacedCounters([false, false, false]);
                setFeedback({ status: 'idle', message: '' });
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#334155] hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Clear Sound Boxes</span>
            </button>
          </div>
        </div>

        {feedback.status !== 'idle' && (
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm font-semibold inline-flex items-center gap-2 ${
              feedback.status === 'correct'
                ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]'
                : 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]'
            }`}
          >
            <span>{feedback.status === 'correct' ? '✓' : '↺'}</span>
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};
