import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Eye,
  EyeOff,
  Sparkles,
  Star,
} from 'lucide-react';
import { READING_LIBRARY_PASSAGES } from '../data/phase2PhonicsData';
import {
  AudioSpeed,
  playSuccessChime,
  playTryAgainTone,
  speakInstruction,
  speakWord,
  stopAllAudio,
} from '../utils/phonicsAudio';
import { LearningMode } from './DashboardView';
import { PhonicsIllustration } from './PhonicsIllustration';

interface ReadingPracticeViewProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  wordsRead: string[];
  passagesCompleted: string[];
  onWordRead: (word: string) => void;
  onPassageCompleted: (passageId: string) => void;
}

const COVER_ACCENTS = [
  'border-[#5EEAD4] bg-gradient-to-b from-[#F0FDFA] to-white',
  'border-[#93C5FD] bg-gradient-to-b from-[#EFF6FF] to-white',
  'border-[#FCD34D] bg-gradient-to-b from-[#FFFBEB] to-white',
  'border-[#D8B4FE] bg-gradient-to-b from-[#F5F3FF] to-white',
  'border-[#FDA4AF] bg-gradient-to-b from-[#FFF1F2] to-white',
];

export const ReadingPracticeView: React.FC<ReadingPracticeViewProps> = ({
  mode,
  audioSpeed,
  wordsRead,
  passagesCompleted,
  onWordRead,
  onPassageCompleted,
}) => {
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [selectedPassageId, setSelectedPassageId] = useState(READING_LIBRARY_PASSAGES[0].id);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [activeWordKey, setActiveWordKey] = useState<string | null>(null);
  const [independentMode, setIndependentMode] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [correctMap, setCorrectMap] = useState<Record<string, boolean>>({});
  const playbackTokenRef = useRef(0);

  const visiblePassages = READING_LIBRARY_PASSAGES.filter((p) =>
    levelFilter === 'all' ? true : p.level === levelFilter
  );

  const passage =
    visiblePassages.find((p) => p.id === selectedPassageId) ||
    visiblePassages[0] ||
    READING_LIBRARY_PASSAGES[0];

  useEffect(() => {
    return () => {
      playbackTokenRef.current += 1;
      stopAllAudio();
    };
  }, []);

  const handleSelectPassage = (id: string) => {
    playbackTokenRef.current += 1;
    stopAllAudio();
    setActiveSentenceId(null);
    setActiveWordKey(null);
    setSelectedPassageId(id);
  };

  const speakSentenceWithWordSweep = async (
    sentence: { id: string; text: string; words: string[] },
    token: number
  ) => {
    setActiveSentenceId(sentence.id);
    const words = sentence.words;
    const msPerWord = audioSpeed === 'slow' ? 520 : 390;

    // Speak the full sentence smoothly as one natural phrase instead of 1-word network calls
    const speechPromise = speakInstruction(sentence.text, audioSpeed);

    if (words.length > 0) {
      for (let wIdx = 0; wIdx < words.length; wIdx++) {
        if (playbackTokenRef.current !== token) return;
        setActiveWordKey(`${sentence.id}-${wIdx}`);
        await new Promise((r) => setTimeout(r, msPerWord));
      }
    }

    await speechPromise;
  };

  const handleReadPassageWithHighlight = async () => {
    const token = ++playbackTokenRef.current;
    stopAllAudio();

    for (const sentence of passage.sentences) {
      if (playbackTokenRef.current !== token) return;
      await speakSentenceWithWordSweep(sentence, token);
      if (playbackTokenRef.current !== token) return;
      await new Promise((r) => setTimeout(r, 220));
    }

    if (playbackTokenRef.current === token) {
      setActiveSentenceId(null);
      setActiveWordKey(null);
    }
  };

  const handleReadSentence = async (sentenceId: string, text: string, words: string[]) => {
    const token = ++playbackTokenRef.current;
    stopAllAudio();
    await speakSentenceWithWordSweep({ id: sentenceId, text, words }, token);

    if (playbackTokenRef.current === token) {
      setActiveWordKey(null);
      setActiveSentenceId(null);
    }
  };

  const handleWordClick = async (rawWord: string, wordKey: string) => {
    playbackTokenRef.current += 1;
    const clean = rawWord.replace(/[^a-zA-Z']/g, '');
    setActiveWordKey(wordKey);
    await speakWord(clean, audioSpeed);
    onWordRead(clean.toUpperCase());
    setActiveWordKey(null);
  };

  const handleAnswerQuestion = (qId: string, chosenIdx: number, correctIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: chosenIdx }));
    const isRight = chosenIdx === correctIdx;
    const nextCorrect = { ...correctMap, [qId]: isRight };
    setCorrectMap(nextCorrect);

    if (isRight) {
      playSuccessChime();
      const allAnsweredRight = passage.questions.every((q) => nextCorrect[q.id]);
      if (allAnsweredRight) {
        onPassageCompleted(passage.id);
      }
    } else {
      playTryAgainTone();
    }
  };

  return (
    <div className="space-y-8">
      {/* Reading Adventures Hero Banner */}
      <section className="rounded-[2rem] border-2 border-[#FF806F]/55 bg-gradient-to-r from-[#FFF3F1] via-[#FFF9E6] to-[#E6FAF7] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#C23F2D]">
            Winkey Words Reading Adventures · {READING_LIBRARY_PASSAGES.length} Digital Storybooks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Illustrated Storybook Library
          </h1>
          <p className="text-sm sm:text-base text-[#334155]">
            {mode === 'teacher'
              ? 'Select any leveled story below to model fluent reading with animated word highlighting and comprehension checks.'
              : 'Read along with Winky! Pick a storybook cover below, follow glowing words, or tap any word to hear it.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIndependentMode(!independentMode)}
            className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ${
              independentMode
                ? 'bg-[#7C3AED] text-white border-[#6D28D9] border-b-4'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#7C3AED]'
            }`}
          >
            {independentMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{independentMode ? 'Independent Mode On' : 'Read Independently'}</span>
          </button>

          <div className="bg-white px-4 py-2.5 rounded-2xl border border-[#FECDD3] flex items-center gap-2">
            <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums">
              {passagesCompleted.length}/9 Stories · {wordsRead.length} Words
            </span>
          </div>
        </div>
      </section>

      {/* Level Filter */}
      <div
        className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#E2E8F0] shadow-2xs"
        role="group"
        aria-label="Reading library levels"
      >
        {(
          [
            { id: 'all', label: 'All 9 Stories' },
            { id: 'beginner', label: 'Level 1 · Stages 1–5' },
            { id: 'intermediate', label: 'Level 2 · Stages 6–12' },
            { id: 'advanced', label: 'Level 3 · Stages 13–20' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setLevelFilter(tab.id)}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
              levelFilter === tab.id
                ? 'bg-[#E11D48] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Storybook Cover Shelf */}
      <section aria-label="Storybook shelf" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiblePassages.map((s, idx) => {
          const active = s.id === passage.id;
          const done = passagesCompleted.includes(s.id);
          const accent = COVER_ACCENTS[idx % COVER_ACCENTS.length];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectPassage(s.id)}
              className={`group text-left rounded-3xl border-2 p-4 transition-all duration-150 hover:-translate-y-1 cursor-pointer flex items-center gap-4 ${accent} ${
                active ? 'ring-4 ring-[#E11D48]/25 border-[#E11D48] shadow-md' : 'hover:shadow-sm'
              }`}
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-xs shrink-0 bg-white">
                <PhonicsIllustration illustrationKey={s.illustrationKey} label={s.title} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#BE123C]">
                    {s.levelLabel}
                  </span>
                  {done && (
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" aria-label="Story completed" />
                  )}
                </div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A] truncate">
                  {s.title}
                </h2>
                <p className="text-xs font-bold text-[#0D9488] inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{active ? 'Reading Now' : 'Read Story'}</span>
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Open Illustrated Storybook Reader */}
      <div className="rounded-[2rem] border-2 border-[#FDA4AF]/70 bg-gradient-to-b from-[#FFFDF9] to-white p-6 sm:p-8 shadow-md space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Storybook Left Cover & Audio Controls */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl border-4 border-white overflow-hidden shadow-md bg-[#FFFBEB] aspect-square">
              <PhonicsIllustration illustrationKey={passage.illustrationKey} label={passage.title} />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                {passage.levelLabel} · {passage.stagesCovered}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {passage.title}
              </h2>
            </div>

            <div className="space-y-2 rounded-2xl bg-[#F0FDFA] border border-[#CCFBF1] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                Story Focus Words (Tap to Hear):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {passage.keyWords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => speakWord(kw, audioSpeed)}
                    className="btn-tactile px-3 py-1.5 rounded-xl bg-white border border-[#99F6E4] hover:bg-[#CCFBF1] text-xs font-extrabold text-[#0F172A] cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>

            {!independentMode && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleReadPassageWithHighlight}
                  className="btn-tactile min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#0EA5E9] hover:bg-[#0284C7] border-b-4 border-b-[#0369A1] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                  <span>Read Story</span>
                </button>
                <button
                  type="button"
                  onClick={handleReadPassageWithHighlight}
                  className="btn-tactile min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FCD34D] border-b-4 border-b-[#F59E0B] text-[#92400E] font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
            )}
          </div>

          {/* Storybook Pages & Animated Word Highlights */}
          <div className="lg:col-span-8 space-y-5">
            {passage.sentences.map((sentence, sIdx) => {
              const isReadingLine = activeSentenceId === sentence.id;
              return (
                <div
                  key={sentence.id}
                  className={`rounded-3xl border-2 p-5 sm:p-6 transition-all space-y-3.5 ${
                    isReadingLine
                      ? 'bg-gradient-to-r from-[#F0FDFA] to-[#E0F2FE] border-[#0D9488] shadow-sm'
                      : 'bg-white border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                      Page Line {sIdx + 1}
                    </span>
                    {!independentMode && (
                      <button
                        type="button"
                        onClick={() => handleReadSentence(sentence.id, sentence.text, sentence.words)}
                        className="btn-tactile min-h-[40px] px-4 py-1.5 rounded-xl bg-[#F0FDFA] border border-[#5EEAD4] text-sm font-extrabold text-[#0F766E] hover:bg-[#CCFBF1] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        <span>Read Line</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {sentence.words.map((word, wIdx) => {
                      const key = `${sentence.id}-${wIdx}`;
                      const cleanUpper = word.replace(/[^a-zA-Z']/g, '').toUpperCase();
                      const alreadyRead = wordsRead.includes(cleanUpper);
                      const isActiveWord = activeWordKey === key;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleWordClick(word, key)}
                          className={`btn-tactile min-h-[48px] px-4 py-2 rounded-2xl font-display text-2xl sm:text-[1.75rem] font-extrabold border-2 transition-all cursor-pointer inline-flex items-center ${
                            isActiveWord
                              ? 'bg-[#0D9488] text-white border-[#0F766E] scale-110 shadow-md'
                              : alreadyRead
                              ? 'bg-[#F0FDFA] text-[#0F172A] border-[#99F6E4] hover:border-[#0D9488]'
                              : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#0D9488] hover:bg-white'
                          }`}
                        >
                          <span>{word}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Comprehension Check Card */}
            <div className="rounded-3xl border-2 border-[#DDD6FE] bg-gradient-to-br from-[#F5F3FF] via-white to-[#FFFBEB] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-extrabold text-[#0F172A] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#7C3AED]" aria-hidden="true" />
                  <span>Story Check</span>
                </h3>
                {passagesCompleted.includes(passage.id) && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#166534] bg-[#DCFCE7] border border-[#4ADE80] px-3 py-1 rounded-xl">
                    <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
                    Story Star Earned!
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {passage.questions.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  const isRight = correctMap[q.id];
                  return (
                    <div key={q.id} className="space-y-2.5 bg-white rounded-2xl border border-[#E2E8F0] p-4">
                      <p className="text-base font-bold text-[#1E293B]">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const picked = chosen === optIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleAnswerQuestion(q.id, optIdx, q.answerIndex)}
                              className={`btn-tactile min-h-[44px] px-4 py-2 rounded-2xl text-sm font-extrabold border-2 cursor-pointer ${
                                picked && isRight
                                  ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534]'
                                  : picked && !isRight
                                  ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] hover:border-[#7C3AED]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined && (
                        <p
                          role="status"
                          className={`text-xs font-extrabold ${isRight ? 'text-[#166534]' : 'text-[#92400E]'}`}
                        >
                          {isRight
                            ? '✓ Hooray! Great reading comprehension.'
                            : '↺ Check the story lines above and try another answer!'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
