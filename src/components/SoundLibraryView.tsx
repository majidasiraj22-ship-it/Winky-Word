import React, { useEffect, useState } from 'react';
import {
  Maximize2,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Play,
  Presentation,
  Volume2,
  Grid3X3,
  Layers,
  Sparkles,
} from 'lucide-react';
import { buildSoundButtons, getUnifiedFlashcards, UnifiedFlashcard } from '../data/phonics';
import { AssessmentAttempt, StudentRecord } from '../utils/classroomStore';
import { enqueueAudioQueue } from '../utils/audioLibraryStore';
import { AudioSpeed, playBlendingSequence, playPhoneme, speakWord } from '../utils/phonicsAudio';
import { buildReviewDeckCards } from '../utils/recommendations';
import { LearningMode } from './DashboardView';
import { DualPhonicsAudioControls } from './DualPhonicsAudioControls';
import { PhonicsIllustration } from './PhonicsIllustration';
import { SpeakerButton } from './SpeakerButton';

interface SoundLibraryViewProps {
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  soundsListened: string[];
  onSoundHeard: (cardId: string) => void;
  openPresentationNonce?: number;
  activeStudent?: StudentRecord | null;
  studentAssessments?: AssessmentAttempt[];
  weakPhonemeKeys?: string[];
}

type FlashcardFilter =
  | 'all'
  | 'review'
  | 'letter'
  | 'blend'
  | 'digraph'
  | 'trigraph'
  | 'vowel-team'
  | 'diphthong'
  | 'r-controlled'
  | 'silent-e';

const WALL_PASTELS = [
  'from-[#CCFBF1] to-[#F0FDFA] border-[#5EEAD4] text-[#0F766E]',
  'from-[#E0F2FE] to-[#EFF6FF] border-[#7DD3FC] text-[#0369A1]',
  'from-[#FEF3C7] to-[#FFFBEB] border-[#FCD34D] text-[#B45309]',
  'from-[#F3E8FF] to-[#F5F3FF] border-[#D8B4FE] text-[#6D28D9]',
  'from-[#FFE4E6] to-[#FFF1F2] border-[#FDA4AF] text-[#BE123C]',
  'from-[#FCE7F3] to-[#FDF2F8] border-[#F9A8D4] text-[#BE185D]',
];

export const SoundLibraryView: React.FC<SoundLibraryViewProps> = ({
  mode,
  audioSpeed,
  soundsListened,
  onSoundHeard,
  openPresentationNonce = 0,
  activeStudent = null,
  studentAssessments = [],
  weakPhonemeKeys = [],
}) => {
  const [viewTab, setViewTab] = useState<'alphabet-wall' | 'flashcards'>('alphabet-wall');
  const [filter, setFilter] = useState<FlashcardFilter>('all');
  const [selectedModalCard, setSelectedModalCard] = useState<UnifiedFlashcard | null>(null);
  const [presentationIndex, setPresentationIndex] = useState<number | null>(null);
  const [showPicture, setShowPicture] = useState(true);
  const [showWords, setShowWords] = useState(true);
  const [isPlayingQueue, setIsPlayingQueue] = useState(false);

  useEffect(() => {
    if (openPresentationNonce > 0) {
      setViewTab('flashcards');
      setPresentationIndex(0);
      setShowPicture(true);
      setShowWords(true);
    }
  }, [openPresentationNonce]);

  const allFlashcards: UnifiedFlashcard[] = getUnifiedFlashcards(mode);
  const letterFlashcards: UnifiedFlashcard[] = allFlashcards.filter((c) => c.category === 'letter');
  const reviewDeckCards: UnifiedFlashcard[] = buildReviewDeckCards(
    activeStudent,
    studentAssessments,
    allFlashcards
  );

  const filteredCards =
    filter === 'review'
      ? reviewDeckCards
      : allFlashcards.filter((card) => (filter === 'all' ? true : card.category === filter));

  // Keyboard navigation in full-screen presentation mode & detail modal
  useEffect(() => {
    if (presentationIndex === null && !selectedModalCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPresentationIndex(null);
        setSelectedModalCard(null);
      }
      if (presentationIndex !== null) {
        if (e.key === 'ArrowRight') {
          setPresentationIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredCards.length
          );
        }
        if (e.key === 'ArrowLeft') {
          setPresentationIndex((prev) =>
            prev === null ? null : (prev - 1 + filteredCards.length) % filteredCards.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presentationIndex, selectedModalCard, filteredCards.length]);

  const activeSlide =
    presentationIndex !== null ? filteredCards[presentationIndex % filteredCards.length] : null;

  return (
    <div className="space-y-8">
      {/* Colorful Sound Library Header */}
      <section className="rounded-[2rem] border-2 border-[#3979E8]/35 bg-gradient-to-r from-[#EDF4FE] via-[#E6FAF7] to-[#FFF4F2] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#3979E8]">
            Winkey Words Sound Library &amp; Alphabet Wall · {allFlashcards.length} Cards
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Explore Every Letter &amp; Sound
          </h1>
          <p className="text-sm sm:text-base text-[#334155]">
            Tap any colourful letter tile on Winky&apos;s Alphabet Wall to hear its sound or open its big interactive card, or browse all 60+ blends, digraphs, and vowel teams!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-2xl bg-white/90 border border-[#CBD5E1]"
            role="group"
            aria-label="Sound library view"
          >
            <button
              type="button"
              onClick={() => setViewTab('alphabet-wall')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                viewTab === 'alphabet-wall'
                  ? 'bg-[#3979E8] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Grid3X3 className="w-4 h-4" aria-hidden="true" />
              <span>Alphabet Wall (A–Z)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('flashcards')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                viewTab === 'flashcards'
                  ? 'bg-[#20BFA9] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>All Cards ({allFlashcards.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setPresentationIndex(0);
              setShowPicture(true);
              setShowWords(true);
            }}
            className="btn-tactile min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#7D66D9] hover:bg-[#6D56C8] border-b-4 border-b-[#5B44B8] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Presentation className="w-5 h-5" aria-hidden="true" />
            <span>Presentation Mode</span>
          </button>
        </div>
      </section>

      {/* Assessment-driven Review Deck Banner */}
      {activeStudent && reviewDeckCards.length > 0 && (
        <section className="rounded-3xl border-2 border-[#FF806F]/55 bg-[#FFF5F3] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#C2410C]">
              Auto Review Deck · {activeStudent.name} ({reviewDeckCards.length} cards)
            </p>
            <p className="text-sm text-[#334155]">
              Surfaced from assessments: <strong className="text-[#0F172A]">{weakPhonemeKeys.slice(0, 6).join(', ')}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isPlayingQueue}
              onClick={() => {
                setIsPlayingQueue(true);
                enqueueAudioQueue(
                  reviewDeckCards.slice(0, 6).map((card) => ({
                    kind: 'phoneme' as const,
                    value: card.phonemeKey,
                    speed: audioSpeed,
                    pauseAfterMs: 320,
                  })),
                  {
                    replace: true,
                    onComplete: () => setIsPlayingQueue(false),
                  }
                );
              }}
              className="btn-tactile min-h-[40px] px-4 py-2 rounded-xl bg-[#FF806F] hover:bg-[#EA6957] disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{isPlayingQueue ? 'Playing Queue...' : 'Play Weak Sounds'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewTab('flashcards');
                setFilter('review');
              }}
              className="btn-tactile min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#FF806F] text-[#C2410C] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Open Review Deck
            </button>
          </div>
        </section>
      )}

      {/* VIEW A: INTERACTIVE ALPHABET WALL */}
      {viewTab === 'alphabet-wall' && (
        <section aria-labelledby="alphabet-wall-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="alphabet-wall-heading" className="font-display text-2xl font-extrabold text-[#0F172A]">
                Interactive Alphabet Wall (A–Z)
              </h2>
              <p className="text-sm text-[#475569]">
                Tap the speaker to hear the sound right away, or tap the letter tile to open its full learning card!
              </p>
            </div>
            <p className="text-sm font-extrabold text-[#0D9488] bg-white px-4 py-2 rounded-2xl border border-[#CCFBF1] tabular-nums">
              {letterFlashcards.filter((l) => soundsListened.includes(l.id)).length} / 26 Letters Explored
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3.5">
            {letterFlashcards.map((card, idx) => {
              const heard = soundsListened.includes(card.id);
              const pastel = WALL_PASTELS[idx % WALL_PASTELS.length];
              return (
                <div
                  key={card.id}
                  className={`relative rounded-3xl border-2 bg-gradient-to-br p-3.5 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-150 flex flex-col justify-between gap-2.5 ${pastel}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    {heard ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-label="Sound heard" />
                    ) : (
                      <span className="text-[10px] font-extrabold uppercase opacity-75">
                        {card.phoneme}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playPhoneme(card.phonemeKey, audioSpeed);
                        onSoundHeard(card.id);
                      }}
                      aria-label={`Play sound for ${card.pattern}`}
                      className="btn-tactile w-8 h-8 rounded-full bg-white/95 border border-black/10 flex items-center justify-center text-[#0F172A] hover:bg-[#0D9488] hover:text-white cursor-pointer shadow-2xs"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playPhoneme(card.phonemeKey, audioSpeed);
                      onSoundHeard(card.id);
                      setSelectedModalCard(card);
                    }}
                    className="text-center space-y-2 cursor-pointer group"
                  >
                    <p className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] group-hover:scale-105 transition-transform">
                      {card.pattern}
                    </p>
                    <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border border-white/80 bg-white shadow-2xs">
                      <PhonicsIllustration
                        illustrationKey={card.illustrationKey}
                        label={card.exampleWord}
                      />
                    </div>
                    <p className="font-display text-xs sm:text-sm font-extrabold text-[#0F172A]">
                      {card.exampleWord}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VIEW B: ALL 60+ FLASHCARDS WITH CATEGORY FILTERS */}
      {viewTab === 'flashcards' && (
        <div className="space-y-6">
          {/* Category Filter Bar */}
          <div
            className="flex flex-wrap items-center gap-1.5 p-2 rounded-3xl bg-white border-2 border-[#E2E8F0] shadow-2xs"
            role="group"
            aria-label="Filter digital flashcards"
          >
            {(
              [
                { id: 'all', label: `All (${allFlashcards.length})` },
                ...(reviewDeckCards.length > 0
                  ? [{ id: 'review' as const, label: `Needs Review (${reviewDeckCards.length})` }]
                  : []),
                { id: 'letter', label: 'Letters (26)' },
                { id: 'silent-e', label: 'Silent E' },
                { id: 'blend', label: 'Blends' },
                { id: 'digraph', label: 'Digraphs' },
                { id: 'trigraph', label: 'Trigraphs' },
                { id: 'vowel-team', label: 'Vowel Teams' },
                { id: 'diphthong', label: 'Diphthongs' },
                { id: 'r-controlled', label: 'R-Controlled' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#0D9488] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Flashcard Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCards.map((card, idx) => {
              const heard = soundsListened.includes(card.id);
              const pastel = WALL_PASTELS[idx % WALL_PASTELS.length];
              return (
                <article
                  key={card.id}
                  className="bg-white rounded-3xl border-2 border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 hover:border-[#0D9488] hover:shadow-md transition-all duration-150"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                          {card.categoryLabel}
                        </p>
                        <p className="font-display text-4xl font-extrabold text-[#0F172A] mt-0.5">
                          {card.pattern}
                        </p>
                        <p className="text-sm font-extrabold text-[#0D9488]">
                          {card.phoneme} · {card.exampleWord}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {heard && (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setPresentationIndex(idx);
                            setShowPicture(true);
                            setShowWords(true);
                          }}
                          aria-label={`Present ${card.pattern} full screen`}
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-[#0F172A] cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedModalCard(card)}
                      className={`block w-full aspect-square rounded-2xl overflow-hidden border-2 bg-gradient-to-br p-1 cursor-pointer hover:scale-[1.02] transition-transform ${pastel}`}
                    >
                      <div className="w-full h-full rounded-xl overflow-hidden bg-white">
                        <PhonicsIllustration
                          illustrationKey={card.illustrationKey}
                          label={`${card.pattern} for ${card.exampleWord}`}
                        />
                      </div>
                    </button>

                    {card.note && (
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{card.note}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <SpeakerButton
                      mode="phoneme"
                      value={card.phonemeKey}
                      label="Sound"
                      speed={audioSpeed}
                      variant="primary"
                      size="sm"
                      onPlayed={() => onSoundHeard(card.id)}
                      className="w-full"
                    />
                    <SpeakerButton
                      mode="word"
                      value={card.exampleWord}
                      label={card.exampleWord}
                      speed={audioSpeed}
                      variant="secondary"
                      size="sm"
                      onPlayed={() => onSoundHeard(card.id)}
                      className="w-full"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* INTERACTIVE ENLARGED LEARNING CARD MODAL */}
      {selectedModalCard && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-card-title"
          onClick={() => setSelectedModalCard(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-[2rem] border-4 border-[#5EEAD4] p-6 sm:p-8 shadow-2xl space-y-6 animate-tile-pop max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
                  {selectedModalCard.categoryLabel} · Interactive Learning Card
                </p>
                <h2 id="modal-card-title" className="font-display text-3xl font-extrabold text-[#0F172A]">
                  {selectedModalCard.pattern} says {selectedModalCard.phoneme}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModalCard(null)}
                aria-label="Close learning card"
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 aspect-square rounded-3xl overflow-hidden border-2 border-[#FCD34D] bg-[#FFFBEB]">
                <PhonicsIllustration
                  illustrationKey={selectedModalCard.illustrationKey}
                  label={selectedModalCard.exampleWord}
                />
              </div>

              <div className="sm:col-span-7 space-y-4">
                <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] to-[#E0F2FE] border-2 border-[#7DD3FC] p-5 text-center space-y-1">
                  <p className="font-display text-6xl font-extrabold text-[#0D9488]">
                    {selectedModalCard.pattern}
                  </p>
                  <p className="text-xl font-extrabold text-[#7C3AED]">
                    {selectedModalCard.phoneme} · {selectedModalCard.exampleWord}
                  </p>
                  <div className="flex flex-wrap items-end justify-center gap-2.5 pt-2">
                    {buildSoundButtons(
                      selectedModalCard.blendParts && selectedModalCard.blendParts.length > 0
                        ? selectedModalCard.blendParts
                        : [selectedModalCard.phonemeKey],
                      selectedModalCard.pattern
                    ).map((sb) => (
                      <div key={sb.id} className="text-center min-w-[26px]">
                        <span className="font-display text-sm font-extrabold text-[#0F172A] block leading-tight">
                          {sb.grapheme}
                        </span>
                        <span
                          className={
                            sb.kind === 'split'
                              ? 'block h-1.5 w-full border-b-2 border-dashed border-[#3979E8] mt-1'
                              : sb.kind === 'bar'
                              ? 'block h-1.5 w-full rounded-full bg-[#A995EF] mt-1'
                              : 'block h-2 w-2 rounded-full bg-[#FF806F] mx-auto mt-1'
                          }
                          aria-hidden="true"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {selectedModalCard.note && (
                  <p className="text-sm text-[#334155] leading-relaxed bg-[#F8FAFC] rounded-2xl p-3.5 border border-[#E2E8F0]">
                    <Sparkles className="w-4 h-4 text-[#F59E0B] inline mr-1.5" aria-hidden="true" />
                    {selectedModalCard.note}
                  </p>
                )}

                <DualPhonicsAudioControls
                  phonemeKey={selectedModalCard.phonemeKey}
                  phonemeLabel={selectedModalCard.phoneme}
                  exampleWord={selectedModalCard.exampleWord}
                  wordSegments={selectedModalCard.blendParts}
                  letterForNameCompare={
                    selectedModalCard.category === 'letter'
                      ? selectedModalCard.pattern[0]
                      : undefined
                  }
                  showLetterNameContrast={
                    mode === 'teacher' && selectedModalCard.category === 'letter'
                  }
                  speed={audioSpeed}
                  onPlayed={() => onSoundHeard(selectedModalCard.id)}
                  compact
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                Tap Example Words to Read Aloud
              </p>
              <div className="flex flex-wrap gap-2">
                {[selectedModalCard.exampleWord, ...selectedModalCard.moreWords].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => speakWord(w, audioSpeed)}
                    className="btn-tactile min-h-[42px] px-4 py-2 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] font-display text-lg font-extrabold cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN CLASSROOM PRESENTATION MODE (PRESERVED 100%) */}
      {activeSlide && presentationIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#F6FBFA] flex flex-col justify-between p-4 sm:p-8 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="presentation-card-title"
        >
          {/* Top Classroom Control Bar */}
          <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#7C3AED]">
                Classroom Presentation Mode · {activeSlide.categoryLabel} · Card{' '}
                {presentationIndex + 1} of {filteredCards.length}
              </p>
              <h2 id="presentation-card-title" className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                Pattern: {activeSlide.pattern} ({activeSlide.phoneme})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPicture(!showPicture)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showPicture ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showPicture ? 'Hide Picture' : 'Show Picture'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowWords(!showWords)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showWords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showWords ? 'Hide Words' : 'Reveal Words'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPresentationIndex(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F172A] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Exit Presentation</span>
              </button>
            </div>
          </div>

          {/* Center Giant Teaching Stage */}
          <div className="max-w-6xl w-full mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 bg-white rounded-[2rem] border-2 border-[#5EEAD4] p-8 sm:p-10 text-center space-y-6 shadow-sm">
              <div className="font-display text-8xl sm:text-9xl font-extrabold tracking-tight text-[#0D9488] leading-none">
                {activeSlide.pattern}
              </div>

              <p className="text-2xl sm:text-3xl font-bold text-[#7C3AED]">
                Sound: {activeSlide.phoneme}
              </p>

              {activeSlide.note && (
                <p className="text-base sm:text-lg text-[#475569] max-w-xl mx-auto">
                  {activeSlide.note}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <SpeakerButton
                  mode="phoneme"
                  value={activeSlide.phonemeKey}
                  label={`Play ${activeSlide.phoneme}`}
                  speed={audioSpeed}
                  variant="primary"
                  size="lg"
                  onPlayed={() => onSoundHeard(activeSlide.id)}
                />
                <SpeakerButton
                  mode="phoneme"
                  value={activeSlide.phonemeKey}
                  label="Repeat Sound"
                  speed={audioSpeed}
                  variant="amber"
                  size="lg"
                  icon="repeat"
                  onPlayed={() => onSoundHeard(activeSlide.id)}
                />
                {activeSlide.blendParts && activeSlide.blendParts.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      playBlendingSequence(
                        activeSlide.blendParts!,
                        activeSlide.exampleWord,
                        {},
                        audioSpeed
                      )
                    }
                    className="btn-tactile min-h-[54px] px-6 py-3 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] border-b-4 border-b-[#5B21B6] text-white font-bold text-lg inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-5 h-5" aria-hidden="true" />
                    <span>Demonstrate Blending</span>
                  </button>
                )}
              </div>

              {showWords && (
                <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
                  <p className="text-xs font-bold text-[#64748B]">
                    Example Words (tap any word to read aloud)
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {[activeSlide.exampleWord, ...activeSlide.moreWords].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => speakWord(w, audioSpeed)}
                        className="btn-tactile min-h-[44px] px-5 py-2 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-display text-xl font-bold cursor-pointer"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-[2rem] border-2 border-[#FCD34D] overflow-hidden shadow-sm">
                <div className="aspect-square">
                  {showPicture ? (
                    <PhonicsIllustration
                      illustrationKey={activeSlide.illustrationKey}
                      label={activeSlide.exampleWord}
                    />
                  ) : (
                    <div className="w-full h-full bg-[#F1F5F9] flex flex-col items-center justify-center p-8 text-center space-y-3">
                      <p className="font-display text-2xl font-bold text-[#0F172A]">Picture Hidden</p>
                      <button
                        type="button"
                        onClick={() => setShowPicture(true)}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D9488] text-white font-bold cursor-pointer"
                      >
                        Reveal Picture
                      </button>
                    </div>
                  )}
                </div>
                {showWords && (
                  <div className="p-5 border-t border-[#FDE68A] bg-[#FFFBEB] flex items-center justify-between">
                    <span className="font-display text-3xl font-extrabold text-[#0F172A]">
                      {activeSlide.exampleWord}
                    </span>
                    <SpeakerButton
                      mode="word"
                      value={activeSlide.exampleWord}
                      label="Say Word"
                      speed={audioSpeed}
                      variant="secondary"
                      size="md"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Next / Previous Card Bar */}
          <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() =>
                setPresentationIndex(
                  (presentationIndex - 1 + filteredCards.length) % filteredCards.length
                )
              }
              className="btn-tactile min-h-[48px] px-6 py-3 rounded-2xl bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] font-bold text-base text-[#0F172A] inline-flex items-center gap-2 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              <span>Previous Card</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setPresentationIndex((presentationIndex + 1) % filteredCards.length)
              }
              className="btn-tactile min-h-[48px] px-6 py-3 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] border-b-4 border-b-[#115E59] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Next Teaching Card</span>
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
