import React, { useEffect, useRef, useState } from 'react';
import { Scissors, Plus, Sparkles, Volume2, ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  CLOSED_SYLLABLES,
  CONTRACTIONS,
  HIGH_FREQ_WORDS,
  OPEN_SYLLABLES,
  PHASE2_STAGE_META,
  PREFIX_EXAMPLES,
  READING_LIBRARY_PASSAGES,
  SUFFIX_EXAMPLES,
  SYLLABLE_DIVISION_WORDS,
} from '../../data/phase2PhonicsData';
import {
  AudioSpeed,
  playSuccessChime,
  playTileTap,
  playTryAgainTone,
  speakInstruction,
  speakWord,
  stopAllAudio,
} from '../../utils/phonicsAudio';
import { LearningMode } from '../DashboardView';
import { PhonicsIllustration } from '../PhonicsIllustration';
import { SpeakerButton } from '../SpeakerButton';
import { StageAssessmentCard } from './StageAssessmentCard';

interface StageSyllablesAndAffixesProps {
  stage: 11 | 12 | 16 | 17 | 18 | 19 | 20;
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  passed: boolean;
  onPassed: (stage: number) => void;
  onWordBlended: (id: string) => void;
}

export const StageSyllablesAndAffixes: React.FC<StageSyllablesAndAffixesProps> = ({
  stage,
  mode,
  audioSpeed,
  passed,
  onPassed,
  onWordBlended,
}) => {
  const meta = PHASE2_STAGE_META[stage];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isSplitOrAttached, setIsSplitOrAttached] = useState(false);
  const [exerciseFeedback, setExerciseFeedback] = useState<{
    status: 'idle' | 'correct' | 'retry';
    message: string;
  }>({ status: 'idle', message: '' });

  // Stage 20 Fluency highlighting state
  const [highlightedWordIdx, setHighlightedWordIdx] = useState<number | null>(null);
  const fluencyTokenRef = useRef(0);

  useEffect(() => {
    return () => {
      fluencyTokenRef.current += 1;
      stopAllAudio();
    };
  }, [stage]);

  const resetLocal = (nextIdx: number) => {
    setSelectedIdx(nextIdx);
    setIsSplitOrAttached(false);
    setExerciseFeedback({ status: 'idle', message: '' });
  };

  return (
    <div className="space-y-6">
      {/* Stage Header */}
      <div className="rounded-3xl border-2 border-[#93C5FD] bg-gradient-to-r from-[#EFF6FF] via-white to-[#FFF1F2] p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0284C7]">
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

        <div className="rounded-2xl bg-white/85 border border-[#DBEAFE] p-4 text-sm text-[#334155] space-y-1">
          <p>
            <strong className="text-[#0F172A]">
              {mode === 'teacher' ? 'Teacher Explanation:' : 'How It Works:'}
            </strong>{' '}
            {meta.teacherExplanation}
          </p>
          {meta.multiSoundNote && (
            <p className="text-[#6D28D9] font-semibold">{meta.multiSoundNote}</p>
          )}
        </div>
      </div>

      {/* STAGES 11 & 12: CLOSED & OPEN SYLLABLES */}
      {(stage === 11 || stage === 12) && (() => {
        const list = stage === 11 ? CLOSED_SYLLABLES : OPEN_SYLLABLES;
        const safeIdx = selectedIdx < list.length ? selectedIdx : 0;
        const current = list[safeIdx];

        return (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap gap-2">
              {list.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => resetLocal(idx)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-display font-bold text-base border cursor-pointer ${
                    idx === safeIdx
                      ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#0EA5E9]'
                  }`}
                >
                  {item.word}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 text-center space-y-6">
                <p className="text-xs font-bold text-[#64748B]">{current.typeLabel}</p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  {current.syllables.map((syl, sIdx) => (
                    <button
                      key={`${current.id}-${sIdx}`}
                      type="button"
                      onClick={() => speakWord(syl, audioSpeed)}
                      className={`min-w-[110px] px-6 py-5 rounded-2xl border-2 font-display text-4xl sm:text-5xl font-extrabold cursor-pointer transition-transform active:scale-95 ${
                        stage === 11
                          ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                          : 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1]'
                      }`}
                    >
                      {syl}
                    </button>
                  ))}
                </div>
                <p className="text-base font-medium text-[#334155]">{current.ruleNote}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <SpeakerButton
                    mode="word"
                    value={current.word}
                    label={`Hear "${current.word}"`}
                    speed={audioSpeed}
                    variant="primary"
                    size="lg"
                    onPlayed={() => onWordBlended(current.id)}
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
                  <div className="aspect-square">
                    <PhonicsIllustration illustrationKey={current.illustrationKey} label={current.word} />
                  </div>
                  <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] text-center font-display text-2xl font-bold text-[#0F172A]">
                    {current.word}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* STAGE 16: SYLLABLE DIVISION */}
      {stage === 16 && (() => {
        const safeIdx = selectedIdx < SYLLABLE_DIVISION_WORDS.length ? selectedIdx : 0;
        const current = SYLLABLE_DIVISION_WORDS[safeIdx];

        return (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap gap-2">
              {SYLLABLE_DIVISION_WORDS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => resetLocal(idx)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-display font-bold text-base border cursor-pointer ${
                    idx === safeIdx
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#0D9488]'
                  }`}
                >
                  {item.word}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 text-center space-y-6">
                <p className="text-xs font-bold text-[#64748B]">
                  Syllable Splitting Animation · {current.typeLabel}
                </p>

                <div className="flex items-center justify-center min-h-[120px]">
                  <button
                    type="button"
                    onClick={() => speakWord(current.syllables[0], audioSpeed)}
                    style={{ transform: `translateX(${isSplitOrAttached ? '-18px' : '0px'})` }}
                    className="px-6 py-5 rounded-2xl bg-[#CCFBF1] border-2 border-[#0D9488] font-display text-4xl sm:text-5xl font-extrabold text-[#0F766E] transition-transform duration-300 cursor-pointer"
                  >
                    {current.syllables[0]}
                  </button>

                  {isSplitOrAttached && (
                    <span className="text-2xl font-extrabold text-[#7C3AED] px-2 animate-tile-pop">
                      |
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => speakWord(current.syllables[1], audioSpeed)}
                    style={{ transform: `translateX(${isSplitOrAttached ? '18px' : '0px'})` }}
                    className="px-6 py-5 rounded-2xl bg-[#E0F2FE] border-2 border-[#0EA5E9] font-display text-4xl sm:text-5xl font-extrabold text-[#0369A1] transition-transform duration-300 cursor-pointer"
                  >
                    {current.syllables[1]}
                  </button>
                </div>

                <p className="text-sm font-medium text-[#334155]">{current.ruleNote}</p>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      playTileTap();
                      const next = !isSplitOrAttached;
                      setIsSplitOrAttached(next);
                      if (next) {
                        onWordBlended(current.id);
                        speakInstruction(`${current.syllables[0]} ... ${current.syllables[1]} ... ${current.word}`, audioSpeed);
                      }
                    }}
                    className="min-h-[48px] px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Scissors className="w-4 h-4" aria-hidden="true" />
                    <span>{isSplitOrAttached ? 'Join Word Back' : 'Split Into Syllables'}</span>
                  </button>
                  <SpeakerButton
                    mode="word"
                    value={current.word}
                    label={`Hear ${current.word}`}
                    speed={audioSpeed}
                    variant="primary"
                    size="lg"
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white">
                  <div className="aspect-square">
                    <PhonicsIllustration illustrationKey={current.illustrationKey} label={current.word} />
                  </div>
                  <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] text-center font-display text-2xl font-bold text-[#0F172A]">
                    {current.syllables.join(' | ')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* STAGES 17 & 18: PREFIXES & SUFFIXES */}
      {(stage === 17 || stage === 18) && (() => {
        const list = stage === 17 ? PREFIX_EXAMPLES : SUFFIX_EXAMPLES;
        const safeIdx = selectedIdx < list.length ? selectedIdx : 0;
        const current = list[safeIdx];
        const isPrefix = stage === 17;

        return (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap gap-2">
              {list.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => resetLocal(idx)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-display font-bold text-base border cursor-pointer ${
                    idx === safeIdx
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#7C3AED]'
                  }`}
                >
                  {item.affix} ({item.combinedWord})
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-10 text-center space-y-6">
              <p className="text-sm font-semibold text-[#64748B]">
                {isPrefix ? 'Prefix' : 'Suffix'} Attachment Demonstration · Meaning: &ldquo;{current.meaning}&rdquo;
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 min-h-[116px]">
                {isPrefix ? (
                  <>
                    <div
                      style={{ transform: `translateX(${isSplitOrAttached ? '10px' : '-10px'})` }}
                      className="px-6 py-4 rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B] font-display text-3xl sm:text-5xl font-extrabold text-[#B45309] transition-transform duration-300"
                    >
                      {current.affix.replace('-', '')}
                    </div>
                    {!isSplitOrAttached && <Plus className="w-6 h-6 text-[#94A3B8]" aria-hidden="true" />}
                    <div
                      style={{ transform: `translateX(${isSplitOrAttached ? '-10px' : '10px'})` }}
                      className="px-6 py-4 rounded-2xl bg-white border-2 border-[#0D9488] font-display text-3xl sm:text-5xl font-extrabold text-[#0F172A] transition-transform duration-300"
                    >
                      {current.baseWord}
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      style={{ transform: `translateX(${isSplitOrAttached ? '10px' : '-10px'})` }}
                      className="px-6 py-4 rounded-2xl bg-white border-2 border-[#0D9488] font-display text-3xl sm:text-5xl font-extrabold text-[#0F172A] transition-transform duration-300"
                    >
                      {current.baseWord}
                    </div>
                    {!isSplitOrAttached && <Plus className="w-6 h-6 text-[#94A3B8]" aria-hidden="true" />}
                    <div
                      style={{ transform: `translateX(${isSplitOrAttached ? '-10px' : '10px'})` }}
                      className="px-6 py-4 rounded-2xl bg-[#F3E8FF] border-2 border-[#7C3AED] font-display text-3xl sm:text-5xl font-extrabold text-[#6D28D9] transition-transform duration-300"
                    >
                      {current.affix.replace('-', '')}
                    </div>
                  </>
                )}
              </div>

              <p className="text-lg font-bold text-[#0F172A]">
                {isSplitOrAttached ? `New Word: ${current.combinedWord}` : current.sentence}
              </p>

              {current.multiPronunciationNote && (
                <p className="text-sm font-semibold text-[#B45309] max-w-xl mx-auto">
                  Multiple Sounds: {current.multiPronunciationNote}
                </p>
              )}

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isSplitOrAttached;
                    setIsSplitOrAttached(next);
                    if (next) {
                      playSuccessChime();
                      onWordBlended(current.id);
                      speakWord(current.combinedWord, audioSpeed);
                    } else {
                      speakWord(current.baseWord, audioSpeed);
                    }
                  }}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isSplitOrAttached
                      ? `Separate ${current.baseWord}`
                      : `Attach ${current.affix} -> ${current.combinedWord}`}
                  </span>
                </button>
                <SpeakerButton
                  mode="instruction"
                  value={current.sentence}
                  label="Hear Sentence"
                  speed={audioSpeed}
                  variant="secondary"
                  size="lg"
                />
              </div>
            </div>
          </div>
        );
      })()}

      {/* STAGE 19: CONTRACTIONS & HIGH-FREQUENCY WORDS */}
      {stage === 19 && (() => {
        const safeIdx = selectedIdx < CONTRACTIONS.length ? selectedIdx : 0;
        const current = CONTRACTIONS[safeIdx];

        return (
          <div className="space-y-6">
            {/* Contraction Snapper */}
            <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-[#0F172A]">Contraction Builder</h3>
                <div className="flex flex-wrap gap-2">
                  {CONTRACTIONS.map((ct, idx) => (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => resetLocal(idx)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-display font-bold text-sm border cursor-pointer ${
                        idx === safeIdx
                          ? 'bg-[#0D9488] text-white border-[#0D9488]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                      }`}
                    >
                      {ct.contraction}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 sm:p-8 text-center space-y-5">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <span className="px-5 py-3 rounded-2xl bg-white border border-[#CBD5E1] font-display text-3xl font-extrabold">
                    {current.words[0]}
                  </span>
                  <Plus className="w-5 h-5 text-[#94A3B8]" aria-hidden="true" />
                  <span className="px-5 py-3 rounded-2xl bg-white border border-[#CBD5E1] font-display text-3xl font-extrabold">
                    {current.words[1]}
                  </span>
                  <ArrowRight className="w-6 h-6 text-[#0D9488]" aria-hidden="true" />
                  <span className="px-6 py-3 rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B] font-display text-4xl font-extrabold text-[#B45309]">
                    {current.contraction}
                  </span>
                </div>
                <p className="text-sm text-[#475569]">
                  The apostrophe (&apos;) replaces the dropped letter(s): <strong>{current.droppedLetters}</strong>.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <SpeakerButton
                    mode="word"
                    value={current.contraction}
                    label={`Say ${current.contraction}`}
                    speed={audioSpeed}
                    variant="primary"
                    size="md"
                    onPlayed={() => onWordBlended(current.id)}
                  />
                  <SpeakerButton
                    mode="instruction"
                    value={current.sentence}
                    label="Hear Example Sentence"
                    speed={audioSpeed}
                    variant="secondary"
                    size="md"
                  />
                </div>
              </div>
            </div>

            {/* High-Frequency Words Grid */}
            <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[#0F172A]">
                  High-Frequency Words (Spot the Tricky Part)
                </h3>
                <p className="text-sm text-[#475569]">
                  Tap each word to hear it and learn which letters follow the rules and which part is tricky.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {HIGH_FREQ_WORDS.map((hw) => (
                  <div
                    key={hw.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl font-extrabold text-[#0F172A]">
                        {hw.word}
                      </span>
                      <SpeakerButton
                        mode="word"
                        value={hw.word}
                        label="Hear"
                        speed={audioSpeed}
                        variant="primary"
                        size="sm"
                        onPlayed={() => onWordBlended(hw.id)}
                      />
                    </div>
                    <p className="text-xs font-semibold text-[#7C3AED]">
                      Tricky Part: {hw.trickyPart}
                    </p>
                    <p className="text-sm text-[#475569]">{hw.tip}</p>
                    <button
                      type="button"
                      onClick={() => speakInstruction(hw.sentence, audioSpeed)}
                      className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
                    >
                      Hear: &ldquo;{hw.sentence}&rdquo;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* STAGE 20: SENTENCES, READING & FLUENCY */}
      {stage === 20 && (() => {
        const passage = READING_LIBRARY_PASSAGES[8]; // Sunset Picnic Together
        const fluencySentence = passage.sentences[0];

        const handlePlayFluencyLine = async () => {
          const token = ++fluencyTokenRef.current;
          stopAllAudio();
          const speechPromise = speakInstruction(fluencySentence.text, audioSpeed);
          const msPerWord = audioSpeed === 'slow' ? 520 : 390;

          for (let i = 0; i < fluencySentence.words.length; i++) {
            if (fluencyTokenRef.current !== token) return;
            setHighlightedWordIdx(i);
            await new Promise((r) => setTimeout(r, msPerWord));
          }
          await speechPromise;

          if (fluencyTokenRef.current === token) {
            setHighlightedWordIdx(null);
            onWordBlended(passage.id);
          }
        };

        return (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <h3 className="text-xl font-bold text-[#0F172A]">
                  Fluency &amp; Expression Practice: {passage.title}
                </h3>
                <p className="text-sm text-[#475569]">
                  Listen as each word highlights in time, then read the full passage aloud smoothly.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePlayFluencyLine}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Read &amp; Highlight Line 1</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {fluencySentence.words.map((w, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => speakWord(w.replace(/[^a-zA-Z']/g, ''), audioSpeed)}
                    className={`px-4 py-2 rounded-xl font-display text-2xl font-bold border transition-all cursor-pointer ${
                      highlightedWordIdx === idx
                        ? 'bg-[#0D9488] text-white border-[#0D9488] scale-105'
                        : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0D9488]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                {passage.sentences.slice(1).map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-1">
                    <p className="font-display text-xl font-semibold text-[#1E293B]">{s.text}</p>
                    <SpeakerButton
                      mode="instruction"
                      value={s.text}
                      label="Hear Line"
                      speed={audioSpeed}
                      variant="secondary"
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Comprehension Check */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">
                Comprehension Check: {passage.questions[0].question}
              </h4>
              <div className="flex flex-wrap gap-3">
                {passage.questions[0].options.map((opt, oIdx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (oIdx === passage.questions[0].answerIndex) {
                        playSuccessChime();
                        setExerciseFeedback({
                          status: 'correct',
                          message: 'Great reading comprehension! Two sweet pies were brought.',
                        });
                      } else {
                        playTryAgainTone();
                        setExerciseFeedback({
                          status: 'retry',
                          message: 'Re-read Line 2 to check how many pies were brought!',
                        });
                      }
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#0D9488] font-semibold text-base cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {exerciseFeedback.status !== 'idle' && (
                <p
                  role="status"
                  className={`text-sm font-semibold flex items-center gap-1.5 ${
                    exerciseFeedback.status === 'correct' ? 'text-[#166534]' : 'text-[#92400E]'
                  }`}
                >
                  {exerciseFeedback.status === 'correct' && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                  <span>{exerciseFeedback.message}</span>
                </p>
              )}
            </div>
          </div>
        );
      })()}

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
