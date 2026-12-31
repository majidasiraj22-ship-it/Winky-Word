import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Languages,
  Lock,
  Map,
  Sparkles,
  Star,
  BookOpen,
} from 'lucide-react';
import { STAGE1_LETTERS } from '../data/phonicsData';
import { ADVENTURE_WORLDS } from '../data/visualAssets';
import { STAGE_URDU_GUIDES } from '../data/urduSupport';
import { TeacherSupportLanguage } from '../utils/classroomStore';
import { AudioSpeed } from '../utils/phonicsAudio';
import { PhonicsProgress } from '../utils/progressStore';
import { LearningMode } from './DashboardView';
import { PhonicsIllustration } from './PhonicsIllustration';
import { Stage1LetterSounds } from './stages/Stage1LetterSounds';
import { Stage2OralBlending } from './stages/Stage2OralBlending';
import { Stage3CvcWords } from './stages/Stage3CvcWords';
import { Stage4Segmenting } from './stages/Stage4Segmenting';
import { Stage5ShortVowels } from './stages/Stage5ShortVowels';
import { Stage6SilentE } from './stages/Stage6SilentE';
import { StagePatternExplorer } from './stages/StagePatternExplorer';
import { StageSyllablesAndAffixes } from './stages/StageSyllablesAndAffixes';

interface PhonicsLessonsViewProps {
  activeStage: number;
  onSelectStage: (stage: number) => void;
  mode: LearningMode;
  audioSpeed: AudioSpeed;
  progress: PhonicsProgress;
  supportLanguage?: TeacherSupportLanguage;
  openMapNonce?: number;
  openLessonNonce?: number;
  onCompleteLesson: (lessonId: string) => void;
  onSoundHeard: (letterId: string) => void;
  onWordBlended: (wordId: string) => void;
  onWordSegmented: (wordId: string) => void;
  onVowelSorted: (cardId: string) => void;
  onStageAssessmentPassed: (stage: number) => void;
}

const ALL_20_STAGES = [
  { stage: 1, title: 'Letter Sounds', illustrationKey: 'apple', topicHint: 'm, s, f, a, p, t, c, i, n, d' },
  { stage: 2, title: 'Oral Blending', illustrationKey: 'sun', topicHint: 'Join spoken sounds' },
  { stage: 3, title: 'CVC Words', illustrationKey: 'cat', topicHint: 'Slide letters into words' },
  { stage: 4, title: 'Segmenting', illustrationKey: 'map', topicHint: '3-sound Elkonin boxes' },
  { stage: 5, title: 'Short Vowels', illustrationKey: 'dog', topicHint: 'a, e, i, o, u vowel sorting' },
  { stage: 6, title: 'Silent E Magic', illustrationKey: 'kite', topicHint: 'kit → kite, hop → hope' },
  { stage: 7, title: 'Beginning Blends', illustrationKey: 'frog', topicHint: 'bl, cl, fl, br, cr, tr' },
  { stage: 8, title: 'Ending Blends', illustrationKey: 'lamp', topicHint: '-mp, -nd, -nt, -st, -ft' },
  { stage: 9, title: 'Consonant Digraphs', illustrationKey: 'ship', topicHint: 'sh, ch, th, wh, ph, ck' },
  { stage: 10, title: 'Trigraphs', illustrationKey: 'bridge', topicHint: 'tch, dge, igh patterns' },
  { stage: 11, title: 'Closed Syllables', illustrationKey: 'rabbit', topicHint: 'cat, nap, rab-bit' },
  { stage: 12, title: 'Open Syllables', illustrationKey: 'robot', topicHint: 'he, me, go, ba-by' },
  { stage: 13, title: 'Vowel Teams', illustrationKey: 'rain', topicHint: 'ai, ay, ee, ea, oa, oo' },
  { stage: 14, title: 'Diphthongs', illustrationKey: 'coin', topicHint: 'oi, oy, ou, ow glides' },
  { stage: 15, title: 'R-Controlled Vowels', illustrationKey: 'bird', topicHint: 'ar, or, er, ir, ur' },
  { stage: 16, title: 'Syllable Division', illustrationKey: 'sunset', topicHint: 'sun-set, nap-kin, pic-nic' },
  { stage: 17, title: 'Prefixes', illustrationKey: 'unhappy', topicHint: 'un-, re-, dis-, pre-, mis-' },
  { stage: 18, title: 'Suffixes', illustrationKey: 'tree', topicHint: '-s, -ed, -ing, -ful, -ly' },
  { stage: 19, title: 'Contractions & HF', illustrationKey: 'boat', topicHint: "I'm, don't, said, come" },
  { stage: 20, title: 'Reading Fluency', illustrationKey: 'moon', topicHint: 'Stories & comprehension' },
] as const;

export const PhonicsLessonsView: React.FC<PhonicsLessonsViewProps> = ({
  activeStage,
  onSelectStage,
  mode,
  audioSpeed,
  progress,
  supportLanguage = 'en',
  openMapNonce = 0,
  openLessonNonce = 0,
  onCompleteLesson,
  onSoundHeard,
  onWordBlended,
  onWordSegmented,
  onVowelSorted,
  onStageAssessmentPassed,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'lesson'>(
    openMapNonce > 0 ? 'map' : 'lesson'
  );

  useEffect(() => {
    if (openMapNonce > 0) {
      setViewMode('map');
    }
  }, [openMapNonce]);

  useEffect(() => {
    if (openLessonNonce > 0) {
      setViewMode('lesson');
    }
  }, [openLessonNonce]);

  // Compute completion for Stages 1-20 using existing progress metrics
  const stage1DoneCount = STAGE1_LETTERS.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;

  const isStageCompleted = (stageNum: number): boolean => {
    if (stageNum === 1) return stage1DoneCount >= STAGE1_LETTERS.length;
    if (stageNum === 2) return progress.wordsBlended.length >= 4;
    if (stageNum === 3) return progress.wordsBlended.length >= 6;
    if (stageNum === 4) return progress.wordsSegmented.length >= 4;
    if (stageNum === 5) return progress.vowelsSorted.length >= 5;
    return progress.stageAssessmentsPassed.includes(stageNum);
  };

  const completedStagesList = ALL_20_STAGES.filter((s) => isStageCompleted(s.stage));
  const highestCompletedStage = completedStagesList.reduce(
    (max, s) => Math.max(max, s.stage),
    0
  );
  // First 5 stages & next frontier stage are unlocked; teacher mode unlocks visual locks everywhere
  const unlockedUpTo = mode === 'teacher' ? 20 : Math.max(5, highestCompletedStage + 1);

  const handleOpenStageFromMap = (stageNum: number) => {
    onSelectStage(stageNum);
    setViewMode('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeStageMeta = ALL_20_STAGES.find((s) => s.stage === activeStage) ?? ALL_20_STAGES[0];
  const passed = isStageCompleted(activeStage);
  const urduGuide = STAGE_URDU_GUIDES[activeStage];

  // =========================================================================
  // VIEW 1: 20-STAGE PHONICS ADVENTURE MAP (WINDING LEARNING JOURNEY)
  // =========================================================================
  if (viewMode === 'map') {
    return (
      <div className="space-y-8">
        {/* Adventure Map Header */}
        <section className="rounded-[2rem] border-2 border-[#3979E8]/35 bg-gradient-to-r from-[#EDF4FE] via-[#E6FAF7] to-[#FFF9E6] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#3979E8]">
              <Map className="w-4 h-4" aria-hidden="true" />
              Winkey Words Adventure Map · 20 Learning Stations
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
              Follow Winky&apos;s Phonics Journey!
            </h1>
            <p className="text-sm sm:text-base text-[#334155]">
              Every word opens a world! Travel across 4 magical lands from Stage 1 to Stage 20 and tap any station stone for interactive lessons, audio, and mini-checks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-white/95 rounded-2xl border-2 border-[#FFD45C] px-5 py-3 flex items-center gap-2.5 shadow-2xs">
              <Star className="w-6 h-6 fill-[#FFD45C] text-[#D97706]" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums leading-none">
                  {completedStagesList.length} / 20
                </p>
                <p className="text-xs font-bold text-[#64748B] mt-0.5">Stages Completed</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleOpenStageFromMap(activeStage)}
              className="btn-tactile min-h-[52px] px-6 py-3 rounded-2xl bg-[#20BFA9] hover:bg-[#179E8C] border-b-4 border-b-[#0F766E] text-white font-display font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>Resume Stage {activeStage}</span>
            </button>
          </div>
        </section>

        {/* 4 Illustrated Worlds with Winding S-Curve Stepping Stone Paths */}
        <div className="space-y-8">
          {ADVENTURE_WORLDS.map((world) => {
            const worldStages = ALL_20_STAGES.filter(
              (st) => st.stage >= world.stageStart && st.stage <= world.stageEnd
            );
            const worldDoneCount = worldStages.filter((st) => isStageCompleted(st.stage)).length;

            return (
              <section
                key={world.id}
                className={`rounded-[2rem] border-2 bg-gradient-to-br overflow-hidden shadow-xs ${world.bgGradient} ${world.borderColor}`}
              >
                {/* World Banner */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center border-b border-black/5 bg-white/40">
                  <div className="lg:col-span-4 h-44 sm:h-48 lg:h-full overflow-hidden">
                    <img
                      src={world.image}
                      alt={world.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className={`text-xs font-extrabold uppercase tracking-wider ${world.accentText}`}>
                        {world.stagesRange} · World {ADVENTURE_WORLDS.indexOf(world) + 1} of 4
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                        {world.name}
                      </h2>
                      <p className="text-sm text-[#334155] max-w-xl leading-relaxed">
                        {world.description}
                      </p>
                    </div>

                    <div className="bg-white/90 rounded-2xl border border-white px-4 py-3 text-center shrink-0 shadow-2xs">
                      <p className={`font-display text-2xl font-extrabold tabular-nums ${world.accentText}`}>
                        {worldDoneCount}/5
                      </p>
                      <p className="text-xs font-bold text-[#64748B]">Stations Done</p>
                    </div>
                  </div>
                </div>

                {/* Winding Adventure Stepping Stones */}
                <div className="relative p-6 sm:p-8">
                  {/* Winding SVG dotted path on desktop */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 1000 110"
                    preserveAspectRatio="none"
                    className="hidden lg:block absolute top-1/2 left-10 right-10 -translate-y-1/2 w-[calc(100%-5rem)] h-28 pointer-events-none opacity-60"
                  >
                    <path
                      d="M 40 35 C 160 10, 220 95, 340 75 C 460 55, 520 15, 650 35 C 770 55, 840 95, 960 65"
                      fill="none"
                      stroke={world.pathStroke}
                      strokeWidth="10"
                      strokeDasharray="16 14"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {worldStages.map((st, idx) => {
                      const completed = isStageCompleted(st.stage);
                      const isCurrent = st.stage === activeStage;
                      const isLocked = st.stage > unlockedUpTo && !completed;
                      // Gentle staggered vertical wave on large screens for winding journey feel
                      const waveMargin = idx % 2 === 1 ? 'lg:mt-8' : 'lg:mb-8';

                      return (
                        <button
                          key={st.stage}
                          type="button"
                          onClick={() => handleOpenStageFromMap(st.stage)}
                          className={`group text-left rounded-3xl border-2 p-4 bg-white transition-all duration-150 hover:-translate-y-1 hover:shadow-md cursor-pointer flex flex-col justify-between gap-3 ${waveMargin} ${
                            isCurrent
                              ? 'border-[#0D9488] ring-4 ring-[#0D9488]/20 shadow-md'
                              : completed
                              ? 'border-[#22C55E] bg-[#F0FDF4]'
                              : isLocked
                              ? 'border-[#E2E8F0] opacity-90 hover:opacity-100 hover:border-[#7DD3FC]'
                              : 'border-[#CBD5E1] hover:border-[#0EA5E9]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`w-10 h-10 rounded-2xl font-display text-lg font-extrabold flex items-center justify-center shadow-2xs shrink-0 ${
                                completed
                                  ? 'bg-[#16A34A] text-white'
                                  : isCurrent
                                  ? 'bg-[#0D9488] text-white'
                                  : isLocked
                                  ? 'bg-[#F1F5F9] text-[#64748B]'
                                  : `${world.accentBg} text-white`
                              }`}
                            >
                              {st.stage}
                            </span>

                            <div className="flex items-center gap-1">
                              {completed ? (
                                <span
                                  className="inline-flex items-center gap-0.5 text-[#D97706]"
                                  aria-label="Stage completed with stars"
                                >
                                  <Star className="w-4 h-4 fill-[#FACC15]" aria-hidden="true" />
                                  <Star className="w-4 h-4 fill-[#FACC15]" aria-hidden="true" />
                                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] ml-0.5" aria-hidden="true" />
                                </span>
                              ) : isLocked ? (
                                <span
                                  className="w-7 h-7 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center"
                                  title="Upcoming milestone — tap anytime to explore"
                                >
                                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0D9488]">
                                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                                  Ready
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#E2E8F0] shrink-0 bg-[#F8FAFC]">
                              <PhonicsIllustration
                                illustrationKey={st.illustrationKey}
                                label={st.title}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide">
                                Stage {st.stage}
                              </p>
                              <h3 className="font-display text-base font-extrabold text-[#0F172A] leading-tight group-hover:text-[#0D9488]">
                                {st.title}
                              </h3>
                              <p className="text-xs text-[#475569] mt-0.5 truncate">{st.topicHint}</p>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-extrabold">
                            <span className={completed ? 'text-[#16A34A]' : world.accentText}>
                              {completed ? 'Replay Lesson' : isLocked ? 'Preview Stage' : 'Start Station'}
                            </span>
                            <ChevronRight
                              className="w-4 h-4 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE STAGE LESSON WORKSPACE WITH QUICK NAVIGATION BAR
  // =========================================================================
  const currentWorld =
    ADVENTURE_WORLDS.find(
      (w) => activeStage >= w.stageStart && activeStage <= w.stageEnd
    ) ?? ADVENTURE_WORLDS[0];

  return (
    <div className="space-y-6">
      {/* Lesson Top Navigation + Adventure Map Return */}
      <div className="bg-white rounded-3xl border-2 border-[#CCFBF1] p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className="btn-tactile min-h-[42px] px-4 py-2 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] border-b-3 border-b-[#3B82F6] text-[#1D4ED8] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Map className="w-4 h-4" aria-hidden="true" />
              <span>Adventure Map (20 Stages)</span>
            </button>

            <div className="hidden sm:block pl-1">
              <p className={`text-xs font-extrabold uppercase tracking-wider ${currentWorld.accentText}`}>
                {currentWorld.name} · Stage {activeStage} of 20
              </p>
              <p className="font-display font-bold text-base text-[#0F172A]">
                {activeStageMeta.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeStage <= 1}
              onClick={() => onSelectStage(Math.max(1, activeStage - 1))}
              aria-label="Previous stage"
              className="btn-tactile min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#E2E8F0] disabled:opacity-40 text-xs sm:text-sm font-bold text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <span className="text-xs sm:text-sm font-extrabold text-[#0F766E] tabular-nums px-2">
              {activeStage} / 20
            </span>
            <button
              type="button"
              disabled={activeStage >= 20}
              onClick={() => onSelectStage(Math.min(20, activeStage + 1))}
              aria-label="Next stage"
              className="btn-tactile min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] border-b-3 border-b-[#115E59] disabled:opacity-40 text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* World Stage Quick Chips */}
        <div
          className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#F1F5F9]"
          role="tablist"
          aria-label="Stages in current world"
        >
          {ALL_20_STAGES.filter(
            (s) => s.stage >= currentWorld.stageStart && s.stage <= currentWorld.stageEnd
          ).map((tab) => {
            const active = activeStage === tab.stage;
            const stagePassed = isStageCompleted(tab.stage);
            return (
              <button
                key={tab.stage}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectStage(tab.stage)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-xs'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#0D9488]'
                }`}
              >
                <span>
                  {tab.stage}. {tab.title}
                </span>
                {stagePassed && !active && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Urdu Teacher Support Banner (preserved 100%) */}
      {mode === 'teacher' && supportLanguage === 'ur' && urduGuide && (
        <div className="rounded-3xl border-2 border-[#DDD6FE] bg-[#F5F3FF] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6D28D9] shrink-0">
            <Languages className="w-4 h-4" aria-hidden="true" />
            <span>Urdu Teacher Note (اردو رہنمائی)</span>
          </div>
          <div dir="rtl" lang="ur" className="urdu-text text-right space-y-0.5">
            <p className="text-sm font-bold text-[#3B0764]">{urduGuide.titleUr}</p>
            <p className="text-sm text-[#4C1D95] leading-relaxed">{urduGuide.noteUr}</p>
          </div>
        </div>
      )}

      {/* Stage Content (Stages 1–20) */}
      {activeStage === 1 && (
        <Stage1LetterSounds
          mode={mode}
          audioSpeed={audioSpeed}
          completedLessons={progress.completedLessons}
          onCompleteLesson={onCompleteLesson}
          onSoundHeard={onSoundHeard}
        />
      )}
      {activeStage === 2 && (
        <Stage2OralBlending
          mode={mode}
          audioSpeed={audioSpeed}
          wordsBlended={progress.wordsBlended}
          onWordBlended={onWordBlended}
        />
      )}
      {activeStage === 3 && (
        <Stage3CvcWords
          mode={mode}
          audioSpeed={audioSpeed}
          wordsBlended={progress.wordsBlended}
          onWordBlended={onWordBlended}
        />
      )}
      {activeStage === 4 && (
        <Stage4Segmenting
          mode={mode}
          audioSpeed={audioSpeed}
          wordsSegmented={progress.wordsSegmented}
          onWordSegmented={onWordSegmented}
        />
      )}
      {activeStage === 5 && (
        <Stage5ShortVowels
          mode={mode}
          audioSpeed={audioSpeed}
          vowelsSorted={progress.vowelsSorted}
          onVowelSorted={onVowelSorted}
        />
      )}

      {activeStage === 6 && (
        <Stage6SilentE
          mode={mode}
          audioSpeed={audioSpeed}
          passed={passed}
          onPassed={onStageAssessmentPassed}
          onWordBlended={onWordBlended}
        />
      )}

      {(activeStage === 7 ||
        activeStage === 8 ||
        activeStage === 9 ||
        activeStage === 10 ||
        activeStage === 13 ||
        activeStage === 14 ||
        activeStage === 15) && (
        <StagePatternExplorer
          stage={activeStage}
          mode={mode}
          audioSpeed={audioSpeed}
          passed={passed}
          onPassed={onStageAssessmentPassed}
          onSoundHeard={onSoundHeard}
        />
      )}

      {(activeStage === 11 ||
        activeStage === 12 ||
        activeStage === 16 ||
        activeStage === 17 ||
        activeStage === 18 ||
        activeStage === 19 ||
        activeStage === 20) && (
        <StageSyllablesAndAffixes
          stage={activeStage}
          mode={mode}
          audioSpeed={audioSpeed}
          passed={passed}
          onPassed={onStageAssessmentPassed}
          onWordBlended={onWordBlended}
        />
      )}
    </div>
  );
};
