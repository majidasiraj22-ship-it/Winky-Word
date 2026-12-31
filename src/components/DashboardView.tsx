import React from 'react';
import {
  PlayCircle,
  BookOpen,
  Volume2,
  Layers,
  BookOpenCheck,
  Gamepad2,
  GraduationCap,
  ArrowRight,
  Presentation,
  Sparkles,
  Star,
  Award,
  Flame,
  CreditCard,
  Map,
  CheckCircle2,
} from 'lucide-react';
import { STAGE1_LETTERS } from '../data/phonicsData';
import { READING_LIBRARY_PASSAGES } from '../data/phase2PhonicsData';
import { ADVENTURE_WORLDS } from '../data/visualAssets';
import { PhonicsProgress } from '../utils/progressStore';
import { PWAInstallButton } from './PWAInstallControls';
import { PhonicsMascot } from './ui/PhonicsMascot';
import { ProgressRing } from './ui/ProgressRing';

export type AppSection =
  | 'dashboard'
  | 'lessons'
  | 'sound-library'
  | 'blending'
  | 'reading'
  | 'games'
  | 'teacher-hub'
  | 'teacher-resources'
  | 'progress';

export type LearningMode = 'student' | 'teacher';

interface DashboardViewProps {
  mode: LearningMode;
  onModeChange: (mode: LearningMode) => void;
  onNavigate: (section: AppSection, stage?: number) => void;
  onLaunchPresentationMode: () => void;
  studentCount?: number;
  progress: PhonicsProgress;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  mode,
  onModeChange,
  onNavigate,
  onLaunchPresentationMode,
  studentCount = 0,
  progress,
}) => {
  const stage1DoneCount = STAGE1_LETTERS.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;

  const stagesCompletedCount =
    (stage1DoneCount >= STAGE1_LETTERS.length ? 1 : 0) +
    (progress.wordsBlended.length >= 4 ? 1 : 0) +
    (progress.wordsBlended.length >= 6 ? 1 : 0) +
    (progress.wordsSegmented.length >= 4 ? 1 : 0) +
    (progress.vowelsSorted.length >= 5 ? 1 : 0) +
    progress.stageAssessmentsPassed.length;

  const gameStars = Object.values(progress.gameScores).reduce(
    (sum, g) => sum + (g?.stars ?? 0),
    0
  );
  const lessonStars =
    progress.completedLessons.length + progress.stageAssessmentsPassed.length * 2;
  const totalStars = gameStars + lessonStars;

  const badgesUnlocked = [
    progress.soundsListened.length >= 5,
    stage1DoneCount >= 5,
    progress.wordsBlended.length >= 4,
    progress.wordsSegmented.length >= 3,
    progress.passagesCompleted.length >= 1,
    progress.passagesCompleted.length >= 3,
    progress.stageAssessmentsPassed.length >= 2,
    totalStars >= 20,
  ].filter(Boolean).length;

  // Next suggested stage on the Adventure Map
  const nextStageToPlay = Math.min(20, Math.max(1, stagesCompletedCount + 1));

  // Daily Learning Challenge tailored to real progress
  const dailyChallenge =
    progress.soundsListened.length < 5
      ? {
          title: 'Hear 5 Letter Sounds Today',
          detail: 'Visit Stage 1 or the Interactive Alphabet Wall and listen to 5 letter sounds.',
          done: progress.soundsListened.length >= 5,
          progressText: `${Math.min(5, progress.soundsListened.length)} / 5 sounds heard`,
          cta: 'Open Alphabet Wall',
          onLaunch: () => onNavigate('sound-library'),
        }
      : progress.wordsBlended.length < 3
      ? {
          title: 'Blend 3 CVC Words',
          detail: 'Slide consonant and vowel sounds together on the Blending Sound Track!',
          done: progress.wordsBlended.length >= 3,
          progressText: `${Math.min(3, progress.wordsBlended.length)} / 3 words blended`,
          cta: 'Practise Blending',
          onLaunch: () => onNavigate('lessons', 3),
        }
      : progress.passagesCompleted.length < 1
      ? {
          title: 'Finish Your First Storybook',
          detail: 'Open Reading Adventures, tap words to hear them, and answer the story check.',
          done: progress.passagesCompleted.length >= 1,
          progressText: `${progress.passagesCompleted.length} / 1 story completed`,
          cta: 'Read a Story',
          onLaunch: () => onNavigate('reading'),
        }
      : {
          title: 'Beat a Round in Phonics Games',
          detail: 'Play any difficulty tier across our 10 colourful phonics games and earn stars!',
          done: gameStars >= 3,
          progressText: `${gameStars} game stars earned`,
          cta: 'Play Games',
          onLaunch: () => onNavigate('games'),
        };

  // 6 Vibrant Illustrated Learning Module Cards in the Winkey Words Palette
  const learningCards: Array<{
    title: string;
    subtitle: string;
    description: string;
    cardGradient: string;
    borderClass: string;
    iconBgClass: string;
    badgeTextClass: string;
    icon: React.ReactNode;
    illustration: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      title: 'Phonics Lessons',
      subtitle: '20-Stage Adventure Map',
      description: 'Travel from Alphabet Forest to Reading Island with guided sound & word lessons.',
      cardGradient: 'from-[#E6FAF7] via-[#F2FDFB] to-white',
      borderClass: 'border-[#20BFA9]/45 hover:border-[#20BFA9]',
      iconBgClass: 'bg-[#20BFA9] text-white',
      badgeTextClass: 'text-[#0F766E]',
      icon: <BookOpen className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="flex items-center gap-1 select-none" aria-hidden="true">
          <span className="w-8 h-8 rounded-lg bg-[#CCFBF1] border border-[#20BFA9]/50 font-display font-extrabold text-[#0F766E] flex items-center justify-center text-sm rotate-[-4deg]">
            Aa
          </span>
          <span className="w-8 h-8 rounded-lg bg-[#FFF9E6] border border-[#FFD45C] font-display font-extrabold text-[#9A6B04] flex items-center justify-center text-sm rotate-[4deg]">
            Ee
          </span>
        </div>
      ),
      onClick: () => onNavigate('lessons', nextStageToPlay),
    },
    {
      title: 'Sound Library',
      subtitle: 'Interactive Alphabet Wall',
      description: 'Tap big colorful A–Z tiles, digraphs & vowel teams to hear pure phonemes.',
      cardGradient: 'from-[#EDF4FE] via-[#F5F9FF] to-white',
      borderClass: 'border-[#3979E8]/35 hover:border-[#3979E8]',
      iconBgClass: 'bg-[#3979E8] text-white',
      badgeTextClass: 'text-[#2557B8]',
      icon: <Volume2 className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="flex items-center gap-1 select-none" aria-hidden="true">
          <span className="w-8 h-8 rounded-lg bg-[#DBEAFE] border border-[#3979E8]/40 font-display font-extrabold text-[#2557B8] flex items-center justify-center text-sm">
            sh
          </span>
          <span className="w-8 h-8 rounded-lg bg-[#EDE9FE] border border-[#A995EF]/60 font-display font-extrabold text-[#5B44B8] flex items-center justify-center text-sm">
            ch
          </span>
        </div>
      ),
      onClick: () => onNavigate('sound-library'),
    },
    {
      title: 'Blending Practice',
      subtitle: 'Sound Trains & Silent E',
      description: 'Slide letters together smoothly and watch Silent E transform short vowels!',
      cardGradient: 'from-[#F4F1FE] via-[#F8F6FF] to-white',
      borderClass: 'border-[#A995EF]/50 hover:border-[#8B72E0]',
      iconBgClass: 'bg-[#8B72E0] text-white',
      badgeTextClass: 'text-[#5B44B8]',
      icon: <Layers className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="flex items-center gap-0.5 select-none" aria-hidden="true">
          <span className="px-1.5 py-1 rounded-md bg-[#EDE9FE] font-display font-extrabold text-[#5B44B8] text-xs">
            c+a+t
          </span>
        </div>
      ),
      onClick: () => onNavigate('lessons', 2),
    },
    {
      title: 'Reading Adventures',
      subtitle: `${READING_LIBRARY_PASSAGES.length} Illustrated Stories`,
      description: 'Read colorful storybooks with word-by-word highlights and story quizzes.',
      cardGradient: 'from-[#FFF3F1] via-[#FFF8F6] to-white',
      borderClass: 'border-[#FF806F]/50 hover:border-[#FF806F]',
      iconBgClass: 'bg-[#FF806F] text-white',
      badgeTextClass: 'text-[#C23F2D]',
      icon: <BookOpenCheck className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="w-10 h-8 rounded-lg bg-[#FFE8E4] border border-[#FF806F]/50 flex items-center justify-center text-[#C23F2D]" aria-hidden="true">
          <BookOpen className="w-4 h-4" />
        </div>
      ),
      onClick: () => onNavigate('reading'),
    },
    {
      title: 'Learning Games',
      subtitle: '10 Fun Phonics Games',
      description: 'Play Sound Detective, Build a Word, Word Sorting & more across 3 levels.',
      cardGradient: 'from-[#FFF9E6] via-[#FFFDF5] to-white',
      borderClass: 'border-[#FFD45C] hover:border-[#E5A918]',
      iconBgClass: 'bg-[#F0B429] text-white',
      badgeTextClass: 'text-[#9A6B04]',
      icon: <Gamepad2 className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="flex items-center gap-1 select-none" aria-hidden="true">
          <Star className="w-5 h-5 fill-[#FFD45C] text-[#D97706]" />
          <Star className="w-4 h-4 fill-[#FFD45C] text-[#D97706]" />
        </div>
      ),
      onClick: () => onNavigate('games'),
    },
    {
      title: 'Flashcards',
      subtitle: '60+ Picture Deck',
      description: 'Swipe big bright letter & spelling cards or launch Classroom Presentation view.',
      cardGradient: 'from-[#F0FDFA] via-[#EFF6FF] to-white',
      borderClass: 'border-[#3979E8]/35 hover:border-[#20BFA9]',
      iconBgClass: 'bg-[#3979E8] text-white',
      badgeTextClass: 'text-[#2557B8]',
      icon: <CreditCard className="w-6 h-6" aria-hidden="true" />,
      illustration: (
        <div className="w-9 h-9 rounded-xl bg-[#DBEAFE] border border-[#3979E8]/40 font-display font-extrabold text-[#2557B8] flex items-center justify-center text-sm select-none" aria-hidden="true">
          Ai
        </div>
      ),
      onClick: onLaunchPresentationMode,
    },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* 1. COMPACT TEACHER & MODE UTILITY STRIP */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 backdrop-blur-xs rounded-2xl border border-[#E2E8F0] px-4 py-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]"
            role="group"
            aria-label="Choose learning mode"
          >
              <button
                type="button"
                onClick={() => onModeChange('student')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  mode === 'student'
                    ? 'bg-[#20BFA9] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Student Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onModeChange('teacher')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  mode === 'teacher'
                    ? 'bg-[#3979E8] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Teacher Mode</span>
              </button>
            </div>

          <PWAInstallButton />
        </div>

        {/* Small Crisp Teacher Access Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('teacher-resources')}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#3979E8]/50 text-xs font-bold text-[#334155] hover:text-[#2557B8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>A4 Printables</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('teacher-hub')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F3F0FD] hover:bg-[#E7E0FC] border border-[#A995EF]/60 text-xs font-bold text-[#5B44B8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Teacher Access{studentCount > 0 ? ` (${studentCount})` : ''}</span>
          </button>
        </div>
      </div>

      {/* 2. WELCOME HERO SECTION WITH SEPARATE TEACHER VS STUDENT EXPERIENCE */}
      <section
        className={`relative overflow-hidden rounded-[2rem] border-2 p-6 sm:p-8 lg:p-10 shadow-sm ${
          mode === 'teacher'
            ? 'border-[#CBD5E1] bg-gradient-to-br from-white via-[#F8FAFC] to-[#EFF6FF]'
            : 'border-[#20BFA9]/40 bg-gradient-to-br from-[#E6FAF7] via-[#EDF4FE] to-[#FFF9E6]'
        }`}
      >
        {/* Soft decorative floating letter shapes in Student Mode */}
        {mode === 'student' && (
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex absolute top-5 right-8 gap-3 opacity-90"
          >
            <span className="animate-float-slow w-11 h-11 rounded-2xl bg-white/90 border border-[#20BFA9]/50 font-display text-xl font-extrabold text-[#0F766E] flex items-center justify-center shadow-xs">
              W
            </span>
            <span className="animate-float-slow w-11 h-11 rounded-2xl bg-[#FFF9E6] border border-[#FFD45C] font-display text-xl font-extrabold text-[#9A6B04] flex items-center justify-center shadow-xs mt-3">
              A
            </span>
            <span className="animate-float-slow w-11 h-11 rounded-2xl bg-[#F3F0FD] border border-[#A995EF]/60 font-display text-xl font-extrabold text-[#5B44B8] flex items-center justify-center shadow-xs">
              T
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <p
                className={`inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider ${
                  mode === 'teacher' ? 'text-[#3979E8]' : 'text-[#0F766E]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#F0B429]" aria-hidden="true" />
                <span>
                  {mode === 'teacher'
                    ? 'Winkey Words Educator Studio · Every Word Opens a World.'
                    : 'Every Word Opens a World.'}
                </span>
              </p>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#0F172A] leading-[1.08] text-balance">
                {mode === 'teacher'
                  ? 'Welcome to Winkey Words for Teachers'
                  : 'Welcome to Winkey Words!'}
              </h1>

              <p className="text-base sm:text-lg font-medium text-[#334155] leading-relaxed max-w-xl">
                {mode === 'teacher'
                  ? 'Organised classroom phonics presentations, 20 structured stages, student profiles, 10-domain assessments, Urdu teaching notes, and offline A4 packs.'
                  : "Let's explore sounds, discover words and become confident readers."}
              </p>
            </div>

            {/* Prominent Primary CTA Row */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('lessons', nextStageToPlay)}
                className={`btn-tactile min-h-[56px] px-8 py-3.5 rounded-2xl text-white font-display font-extrabold text-lg inline-flex items-center gap-2.5 shadow-md cursor-pointer ${
                  mode === 'teacher'
                    ? 'bg-[#3979E8] hover:bg-[#2557B8] border border-[#2557B8] border-b-4 border-b-[#1E40AF]'
                    : 'bg-[#20BFA9] hover:bg-[#179E8C] border border-[#0F766E] border-b-4 border-b-[#115E59]'
                }`}
              >
                <PlayCircle className="w-6 h-6" aria-hidden="true" />
                <span>
                  {mode === 'teacher' ? 'Present Phonics Map' : 'Start Learning'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              {mode === 'teacher' ? (
                <button
                  type="button"
                  onClick={() => onNavigate('teacher-hub')}
                  className="btn-tactile min-h-[56px] px-6 py-3.5 rounded-2xl bg-white hover:bg-[#F3F0FD] border-2 border-[#A995EF] border-b-4 border-b-[#7D66D9] text-[#5B44B8] font-display font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  <span>Teacher Dashboard</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('games')}
                  className="btn-tactile min-h-[56px] px-6 py-3.5 rounded-2xl bg-white hover:bg-[#FFF9E6] border-2 border-[#FFD45C] border-b-4 border-b-[#E5A918] text-[#9A6B04] font-display font-extrabold text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <Gamepad2 className="w-5 h-5" aria-hidden="true" />
                  <span>Play Games</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Mascot + Daily Challenge Card */}
          <div className="lg:col-span-5 space-y-4">
            <PhonicsMascot
              size="lg"
              audioSpeed={progress.audioSpeed}
              message={
                mode === 'teacher'
                  ? 'Hello, Teacher! Your 20-stage Winkey Words curriculum & student reports are ready.'
                  : 'Hi friend! I am Winky! Tap me for a cheer, or try today’s Daily Challenge below!'
              }
              subMessage="Winky · Winkey Words Reading Companion"
            />

            {/* Daily Learning Challenge Card */}
            <div className="rounded-3xl bg-white/95 border-2 border-[#FFD45C] p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9A6B04]">
                  <Flame className="w-4 h-4 text-[#FF806F]" aria-hidden="true" />
                  Daily Learning Challenge
                </span>
                <span className="text-xs font-bold text-[#0F766E] tabular-nums">
                  {dailyChallenge.progressText}
                </span>
              </div>

              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
                  {dailyChallenge.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-snug">
                  {dailyChallenge.detail}
                </p>
              </div>

              <button
                type="button"
                onClick={dailyChallenge.onLaunch}
                className="btn-tactile w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#FFF9E6] hover:bg-[#FEF3C7] border border-[#FFD45C] border-b-3 border-b-[#E5A918] text-[#9A6B04] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {dailyChallenge.done && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />}
                <span>{dailyChallenge.cta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ANIMATED LEARNING PROGRESS RINGS */}
      <section aria-labelledby="progress-rings-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="progress-rings-heading" className="font-display text-2xl font-extrabold text-[#0F172A]">
              Your Reading Progress
            </h2>
            <p className="text-sm text-[#475569]">
              Every sound you hear, word you blend, and story you read fills your learning rings!
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-sm font-bold text-[#0D9488] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>See all badges &amp; details</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ProgressRing
            value={stagesCompletedCount}
            max={20}
            label="Phonics Stages"
            sublabel="20 stages on the map"
            color="teal"
          />
          <ProgressRing
            value={progress.soundsListened.length}
            max={26}
            label="Sounds Explored"
            sublabel="Letters & patterns heard"
            color="blue"
          />
          <ProgressRing
            value={progress.passagesCompleted.length}
            max={READING_LIBRARY_PASSAGES.length}
            label="Stories Completed"
            sublabel="Leveled reading books"
            color="coral"
          />
          <ProgressRing
            value={totalStars}
            max={Math.max(30, totalStars)}
            label="Stars Earned"
            sublabel={`${badgesUnlocked} of 8 badges unlocked`}
            color="yellow"
          />
        </div>
      </section>

      {/* 4. 6 COLOURFUL ILLUSTRATED MODULE CARDS */}
      <section aria-labelledby="modules-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="modules-heading" className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Explore Learning Worlds
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Pick a colourful activity card below to jump straight in!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {learningCards.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className={`group text-left rounded-3xl border-2 bg-gradient-to-br p-6 shadow-xs hover:shadow-md transition-all duration-150 hover:-translate-y-1 flex flex-col justify-between gap-5 cursor-pointer ${card.cardGradient} ${card.borderClass}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xs ${card.iconBgClass}`}>
                    {card.icon}
                  </div>
                  {card.illustration}
                </div>

                <div>
                  <p className={`text-xs font-extrabold uppercase tracking-wider ${card.badgeTextClass}`}>
                    {card.subtitle}
                  </p>
                  <h3 className="font-display text-xl font-extrabold text-[#0F172A] mt-0.5">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${card.badgeTextClass}`}>
                <span>Open {card.title}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. PHONICS ADVENTURE MAP PREVIEW (4 ILLUSTRATED WORLDS) */}
      <section aria-labelledby="worlds-preview-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="worlds-preview-heading" className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              20-Stage Phonics Adventure Journey
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Follow the winding path through 4 magical reading lands from Stage 1 to Stage 20.
            </p>
          </div>
            <button
              type="button"
              onClick={() => onNavigate('lessons')}
              className="btn-tactile min-h-[44px] px-5 py-2 rounded-2xl bg-[#3979E8] hover:bg-[#2557B8] border-b-4 border-b-[#1E40AF] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Map className="w-4 h-4" aria-hidden="true" />
              <span>Open Full Adventure Map</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ADVENTURE_WORLDS.map((world) => (
              <button
                key={world.id}
                type="button"
                onClick={() => onNavigate('lessons', world.stageStart)}
                className={`group text-left rounded-3xl border-2 overflow-hidden bg-gradient-to-b shadow-xs hover:shadow-md transition-all duration-150 hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${world.bgGradient} ${world.borderColor}`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                  <img
                    src={world.image}
                    alt={world.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className={`text-xs font-extrabold uppercase tracking-wider ${world.accentText}`}>
                    {world.stagesRange}
                  </p>
                  <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                    {world.name}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                    {world.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6. DAILY REWARD STARS & BADGES BANNER */}
        <section className="rounded-3xl border-2 border-[#A995EF]/50 bg-gradient-to-r from-[#FFF9E6] via-[#FFF4F2] to-[#F3F0FD] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF9E6] border-2 border-[#FFD45C] text-[#9A6B04] flex items-center justify-center shrink-0">
              <Award className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B44B8]">
                Daily Rewards &amp; Star Chest
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                You have collected {totalStars} Stars &amp; {badgesUnlocked} Badges!
              </h2>
              <p className="text-sm text-[#475569] mt-0.5">
                Complete lessons, story quizzes, and games to fill your Winkey Words badge collection.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
            <div className="flex items-center gap-1 bg-white px-4 py-2.5 rounded-2xl border border-[#FFD45C] shadow-2xs">
              <Star className="w-5 h-5 fill-[#FFD45C] text-[#D97706]" aria-hidden="true" />
              <span className="font-display text-lg font-extrabold text-[#0F172A] tabular-nums">
                {totalStars}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="btn-tactile min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#7D66D9] hover:bg-[#6D56C8] border-b-4 border-b-[#5B44B8] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>View Badges</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    );
  };
