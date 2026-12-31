import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  HardDriveDownload,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { EnglishAccent } from '../data/audioCatalog';
import { STAGE1_LETTERS, VOWEL_SORT_CARDS } from '../data/phonicsData';
import { PHASE2_STAGE_META, READING_LIBRARY_PASSAGES } from '../data/phase2PhonicsData';
import { OFFLINE_PACKS } from '../utils/offlineResources';
import { AudioSpeed } from '../utils/phonicsAudio';
import { GameKey, PhonicsProgress } from '../utils/progressStore';
import { ProgressRing } from './ui/ProgressRing';

interface StudentProgressViewProps {
  progress: PhonicsProgress;
  onAudioSpeedChange: (speed: AudioSpeed) => void;
  onAccentChange: (accent: EnglishAccent) => void;
  onSoundEffectsToggle: (enabled: boolean) => void;
  onResetProgress: () => void;
  onOpenStage?: (stage: number) => void;
  onOpenOfflineResources?: () => void;
}

const ALL_GAMES_META: Array<{ key: GameKey; name: string; stageHint: string }> = [
  { key: 'listenIdentify', name: '1. Listen & Identify', stageHint: 'Stages 1–5' },
  { key: 'matchPicture', name: '2. Match the Picture', stageHint: 'Stages 1–5' },
  { key: 'buildWord', name: '3. Build a Word', stageHint: 'Stage 3 CVC' },
  { key: 'soundDetective', name: '4. Sound Detective', stageHint: 'Beginning, Middle & End' },
  { key: 'blendSounds', name: '5. Blend the Sounds', stageHint: 'Oral & Word Blending' },
  { key: 'missingLetter', name: '6. Missing Letter', stageHint: 'Vowels, Blends & Teams' },
  { key: 'wordSorting', name: '7. Word Sorting', stageHint: 'Short vs Long & Patterns' },
  { key: 'readMatch', name: '8. Read and Match', stageHint: 'Decode & Picture Match' },
  { key: 'syllableChallenge', name: '9. Syllable Challenge', stageHint: 'Stages 11, 12 & 16' },
  { key: 'quickReading', name: '10. Quick Reading', stageHint: 'Fluency & Sentences' },
];

export const StudentProgressView: React.FC<StudentProgressViewProps> = ({
  progress,
  onAudioSpeedChange,
  onAccentChange,
  onSoundEffectsToggle,
  onResetProgress,
  onOpenStage,
  onOpenOfflineResources,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const stage1DoneCount = STAGE1_LETTERS.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;

  const gameStars = ALL_GAMES_META.reduce(
    (sum, g) => sum + (progress.gameScores[g.key]?.stars ?? 0),
    0
  );
  const lessonStars =
    progress.completedLessons.length + progress.stageAssessmentsPassed.length * 2;
  const totalStars = gameStars + lessonStars;

  const stages1to20 = [
    { stage: 1, title: 'Letter Sounds', done: stage1DoneCount >= STAGE1_LETTERS.length },
    { stage: 2, title: 'Oral Blending', done: progress.wordsBlended.length >= 4 },
    { stage: 3, title: 'CVC Words', done: progress.wordsBlended.length >= 6 },
    { stage: 4, title: 'Segmenting', done: progress.wordsSegmented.length >= 4 },
    { stage: 5, title: 'Short Vowels', done: progress.vowelsSorted.length >= 5 },
    ...Object.values(PHASE2_STAGE_META)
      .sort((a, b) => a.stage - b.stage)
      .map((meta) => ({
        stage: meta.stage,
        title: meta.shortTitle,
        done: progress.stageAssessmentsPassed.includes(meta.stage),
      })),
  ];

  const stagesCompletedCount = stages1to20.filter((s) => s.done).length;

  const badges = [
    {
      id: 'first-sound',
      title: 'Sound Explorer',
      detail: 'Heard 5+ phonics sounds',
      earned: progress.soundsListened.length >= 5,
    },
    {
      id: 'lesson-starter',
      title: 'Stage 1 Star',
      detail: 'Completed 5+ starter letter lessons',
      earned: stage1DoneCount >= 5,
    },
    {
      id: 'blend-builder',
      title: 'Word Blender',
      detail: 'Blended 4+ whole words',
      earned: progress.wordsBlended.length >= 4,
    },
    {
      id: 'sound-splitter',
      title: 'Sound Box Pro',
      detail: 'Segmented 3+ words into boxes',
      earned: progress.wordsSegmented.length >= 3,
    },
    {
      id: 'story-milestone-1',
      title: 'First Story Reader',
      detail: 'Completed 1+ reading passage',
      earned: progress.passagesCompleted.length >= 1,
    },
    {
      id: 'story-milestone-3',
      title: 'Bookworm Milestone',
      detail: 'Completed 3+ reading passages',
      earned: progress.passagesCompleted.length >= 3,
    },
    {
      id: 'advanced-reader',
      title: 'Fluency Climber',
      detail: 'Passed 2+ Stages 6–20 checks',
      earned: progress.stageAssessmentsPassed.length >= 2,
    },
    {
      id: 'star-collector',
      title: '20-Star Effort Award',
      detail: 'Earned 20+ stars across lessons & games',
      earned: totalStars >= 20,
    },
  ];

  const earnedBadgesCount = badges.filter((b) => b.earned).length;
  const encouragementMessage =
    stagesCompletedCount >= 10
      ? 'Amazing reading growth! You are tackling advanced patterns and full stories with confidence.'
      : totalStars >= 10
      ? 'Wonderful effort! Every sound you listen to and every word you blend builds stronger reading.'
      : 'Every great reader starts one sound at a time. Tap any lesson or game to earn your next star!';

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border-2 border-[#C4B5FD] bg-gradient-to-r from-[#F5F3FF] via-[#FDF2F8] to-[#FFFBEB] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] border-2 border-[#FCD34D] text-[#B45309] flex items-center justify-center shrink-0">
            <Sparkles className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Student Progress &amp; Rewards · {earnedBadgesCount} / {badges.length} Badges Unlocked
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-0.5">
              {encouragementMessage}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 tabular-nums">
              {lessonStars} stars from completed lessons + {gameStars} stars from learning games
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border-2 border-[#FCD34D] px-5 py-3 flex items-center gap-2.5 self-start md:self-auto shrink-0 shadow-2xs">
          <Star className="w-6 h-6 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
          <span className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {totalStars} Stars
          </span>
        </div>
      </div>

      {/* Animated Progress Ring Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ProgressRing
          value={stagesCompletedCount}
          max={20}
          label="Stages Mastered"
          sublabel={`${stage1DoneCount}/${STAGE1_LETTERS.length} Stage 1 letters done`}
          color="teal"
        />
        <ProgressRing
          value={progress.wordsBlended.length + progress.wordsSegmented.length}
          max={Math.max(20, progress.wordsBlended.length + progress.wordsSegmented.length)}
          label="Words Practised"
          sublabel={`${progress.wordsBlended.length} blended · ${progress.wordsSegmented.length} segmented`}
          color="blue"
        />
        <ProgressRing
          value={progress.passagesCompleted.length}
          max={READING_LIBRARY_PASSAGES.length}
          label="Stories Completed"
          sublabel={`${progress.wordsRead.length} story words tapped`}
          color="coral"
        />
        <ProgressRing
          value={totalStars}
          max={Math.max(30, totalStars)}
          label="Stars Collected"
          sublabel={`${earnedBadgesCount} personal badges earned`}
          color="yellow"
        />
      </div>

      {/* Personal Achievement Badges & Milestones (Non-competitive) */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#7C3AED]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#0F172A]">
            Personal Achievement Badges &amp; Reading Milestones
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                b.earned
                  ? 'bg-[#F5F3FF] border-[#C4B5FD] text-[#4C1D95]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              <Award
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  b.earned ? 'text-[#7C3AED]' : 'text-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">{b.title}</p>
                <p className="text-xs mt-0.5">{b.detail}</p>
                <p className="text-[11px] font-bold mt-1">
                  {b.earned ? '✓ Earned' : 'Keep going'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stages 1-20 Mastery Roadmap */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0F172A]">All 20 Phonics Stages Progress</h2>
          <span className="text-sm font-semibold text-[#0D9488] tabular-nums">
            {stagesCompletedCount} / 20 Stages Completed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {stages1to20.map((st) => (
            <button
              key={st.stage}
              type="button"
              onClick={() => onOpenStage?.(st.stage)}
              className={`rounded-2xl border p-3.5 text-left flex items-center justify-between gap-2 transition-colors ${
                onOpenStage ? 'cursor-pointer hover:border-[#0D9488]' : ''
              } ${
                st.done
                  ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
              }`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                  Stage {st.stage}
                </p>
                <p className="text-sm font-bold text-[#0F172A] mt-0.5">{st.title}</p>
              </div>
              {st.done && <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>

      {/* Stage 1 Checklist */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0F172A]">Stage 1 Starter Letters Checklist</h2>
          <span className="text-sm font-semibold text-[#0D9488] tabular-nums">
            {progress.vowelsSorted.length} / {VOWEL_SORT_CARDS.length} Short Vowel Sorts Completed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {STAGE1_LETTERS.map((item) => {
            const done = progress.completedLessons.includes(item.id);
            const heard = progress.soundsListened.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 flex items-center justify-between ${
                  done
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                    : heard
                    ? 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                <div>
                  <p className="font-display text-xl font-extrabold">
                    {item.uppercase} {item.lowercase}
                  </p>
                  <p className="text-xs font-semibold">
                    {done ? 'Completed' : heard ? 'Listened' : 'Not started'}
                  </p>
                </div>
                {done && <CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      </section>

      {/* Reading Passages & Offline Packs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0F172A]">Reading Library Passages</h2>
          </div>
          <div className="space-y-2.5">
            {READING_LIBRARY_PASSAGES.map((passage) => {
              const completed = progress.passagesCompleted.includes(passage.id);
              return (
                <div
                  key={passage.id}
                  className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${
                    completed
                      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{passage.title}</p>
                    <p className="text-xs">{passage.levelLabel} · {passage.stagesCovered}</p>
                  </div>
                  {completed ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-semibold text-[#64748B]">Unread</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <HardDriveDownload className="w-5 h-5 text-[#0369A1]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#0F172A]">Offline Packs Cached</h2>
            </div>
            <p className="text-sm text-[#475569]">
              {progress.offlinePacksSaved.length} of {OFFLINE_PACKS.length} A4 printable resource packs saved in offline browser storage for no-internet lessons.
            </p>
            <div className="space-y-2">
              {OFFLINE_PACKS.map((pack) => {
                const saved = progress.offlinePacksSaved.includes(pack.id);
                return (
                  <div
                    key={pack.id}
                    className={`rounded-xl border px-4 py-2 flex items-center justify-between text-xs sm:text-sm ${
                      saved
                        ? 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    <span className="font-semibold">{pack.title}</span>
                    <span className="text-xs font-bold">{saved ? 'Offline Ready' : 'Not Cached'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {onOpenOfflineResources && (
            <button
              type="button"
              onClick={onOpenOfflineResources}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-bold cursor-pointer self-start"
            >
              Manage Offline Downloads
            </button>
          )}
        </section>
      </div>

      {/* All 10 Game Scores */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A]">All 10 Learning Games Best Scores</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ALL_GAMES_META.map((g) => {
            const data = progress.gameScores[g.key] ?? { best: 0, played: 0, stars: 0 };
            return (
              <div
                key={g.key}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-sm text-[#0F172A]">{g.name}</h3>
                  <p className="text-xs text-[#64748B]">{g.stageHint}</p>
                </div>
                <div className="space-y-1 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs text-[#475569] tabular-nums">
                    <span>Best: {data.best} / 6</span>
                    <span>Played: {data.played}</span>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                    <span>{data.stars} Stars</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audio Settings & Reset */}
      <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0F172A]">Audio &amp; Classroom Controls</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]"
              role="group"
              aria-label="Audio playback speed"
            >
              <button
                type="button"
                onClick={() => onAudioSpeedChange('normal')}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  progress.audioSpeed === 'normal'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B]'
                }`}
              >
                Normal Speed
              </button>
              <button
                type="button"
                onClick={() => onAudioSpeedChange('slow')}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  progress.audioSpeed === 'slow'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B]'
                }`}
              >
                Slow &amp; Clear
              </button>
            </div>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]"
              role="group"
              aria-label="English accent preference"
            >
              <button
                type="button"
                onClick={() => onAccentChange('en-GB')}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  progress.accent === 'en-GB'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B]'
                }`}
              >
                British (en-GB)
              </button>
              <button
                type="button"
                onClick={() => onAccentChange('en-US')}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  progress.accent === 'en-US'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B]'
                }`}
              >
                American (en-US)
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSoundEffectsToggle(!progress.soundEffectsEnabled)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                progress.soundEffectsEnabled
                  ? 'bg-[#CCFBF1] border-[#99F6E4] text-[#0F766E]'
                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#64748B]'
              }`}
            >
              Game Sound Effects: {progress.soundEffectsEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#FCA5A5] text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Saved Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DC2626] text-white text-sm font-bold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#475569] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
