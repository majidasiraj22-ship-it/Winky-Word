import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Menu,
  X,
  Gauge,
  Globe,
  Presentation,
  Sparkles,
  GraduationCap,
  BarChart3,
  Users,
  Home,
  Map,
  Volume2,
  BookOpenCheck,
  Gamepad2,
} from 'lucide-react';
import { DashboardView, AppSection, LearningMode } from './components/DashboardView';
import { LearningGamesView } from './components/LearningGamesView';
import { PhonicsLessonsView } from './components/PhonicsLessonsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallControls';
import { ReadingPracticeView } from './components/ReadingPracticeView';
import { SoundLibraryView } from './components/SoundLibraryView';
import { StudentProgressView } from './components/StudentProgressView';
import { TeacherHubTab, TeacherHubView } from './components/teacher/TeacherHubView';
import { TeacherResourcesView } from './components/TeacherResourcesView';
import { WinkeyWordsLogo } from './components/ui/WinkeyWordsLogo';
import { EnglishAccent } from './data/audioCatalog';
import {
  AssessmentAttempt,
  AssessmentDomain,
  ClassroomState,
  createId,
  createSampleDemoData,
  DEFAULT_CLASSROOM_STATE,
  loadClassroomState,
  saveClassroomState,
  StudentRecord,
  TeacherSupportLanguage,
} from './utils/classroomStore';
import {
  AudioSpeed,
  preloadEssentialPhonicsAudio,
  setAudioAccent,
  setSoundEffectsEnabled,
  stopAllAudio,
} from './utils/phonicsAudio';
import {
  addUniqueItem,
  addUniqueNumber,
  GameKey,
  loadProgress,
  PhonicsProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/progressStore';
import { extractWeakPhonemeKeys } from './utils/recommendations';

export default function App() {
  const [section, setSection] = useState<AppSection>('dashboard');
  const [activeStage, setActiveStage] = useState<number>(1);
  const [mode, setMode] = useState<LearningMode>('student');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openPresentationNonce, setOpenPresentationNonce] = useState(0);
  const [openMapNonce, setOpenMapNonce] = useState(0);
  const [openLessonNonce, setOpenLessonNonce] = useState(0);
  const [teacherHubTab, setTeacherHubTab] = useState<TeacherHubTab>('dashboard');
  const [progress, setProgress] = useState<PhonicsProgress>(() => loadProgress());
  const [classroom, setClassroom] = useState<ClassroomState>(() => loadClassroomState());

  useEffect(() => {
    setSoundEffectsEnabled(progress.soundEffectsEnabled);
    setAudioAccent(progress.accent);
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    preloadEssentialPhonicsAudio(progress.accent);
  }, [progress.accent]);

  useEffect(() => {
    saveClassroomState(classroom);
  }, [classroom]);

  const handleNavigate = (nextSection: AppSection, stage?: number) => {
    stopAllAudio();
    if (stage) {
      setActiveStage(stage);
      setOpenMapNonce(0);
      setOpenLessonNonce((n) => n + 1);
    } else if (nextSection === 'lessons') {
      setOpenMapNonce((n) => n + 1);
    }
    setSection(nextSection);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchPresentationMode = () => {
    stopAllAudio();
    setMode('teacher');
    setOpenPresentationNonce((n) => n + 1);
    setSection('sound-library');
    setMobileMenuOpen(false);
  };

  // Helper to update the currently active student's evidence log when practising in class
  const updateActiveStudent = (updater: (stu: StudentRecord) => StudentRecord) => {
    setClassroom((prev) => {
      if (!prev.activeStudentId) return prev;
      return {
        ...prev,
        students: prev.students.map((stu) =>
          stu.id === prev.activeStudentId ? updater(stu) : stu
        ),
      };
    });
  };

  const recordStudentDomainPractice = (
    stu: StudentRecord,
    domain: AssessmentDomain,
    item: string
  ): StudentRecord => {
    const existing = stu.practiceByDomain[domain] ?? {
      sessions: 0,
      correctItems: [],
      struggledItems: [],
    };
    return {
      ...stu,
      practiceByDomain: {
        ...stu.practiceByDomain,
        [domain]: {
          ...existing,
          sessions: existing.sessions + 1,
          correctItems: addUniqueItem(existing.correctItems, item),
        },
      },
    };
  };

  const handleCompleteLesson = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: addUniqueItem(prev.completedLessons, lessonId),
      soundsListened: addUniqueItem(prev.soundsListened, lessonId),
    }));
    updateActiveStudent((stu) => {
      const updated = recordStudentDomainPractice(stu, 'letter-sound', lessonId);
      const isNew = !stu.completedLessons.includes(lessonId);
      return {
        ...updated,
        completedLessons: addUniqueItem(stu.completedLessons, lessonId),
        soundsMastered: addUniqueItem(stu.soundsMastered, lessonId),
        starsEarned: stu.starsEarned + (isNew ? 1 : 0),
      };
    });
  };

  const handleSoundHeard = (letterId: string) => {
    setProgress((prev) => ({
      ...prev,
      soundsListened: addUniqueItem(prev.soundsListened, letterId),
    }));
  };

  const handleWordBlended = (wordId: string) => {
    setProgress((prev) => ({
      ...prev,
      wordsBlended: addUniqueItem(prev.wordsBlended, wordId),
    }));
    updateActiveStudent((stu) => {
      const updated = recordStudentDomainPractice(stu, 'word-blending', wordId);
      return {
        ...updated,
        wordsReadCorrectly: addUniqueItem(stu.wordsReadCorrectly, wordId.toUpperCase()),
      };
    });
  };

  const handleWordSegmented = (wordId: string) => {
    setProgress((prev) => ({
      ...prev,
      wordsSegmented: addUniqueItem(prev.wordsSegmented, wordId),
    }));
    updateActiveStudent((stu) => recordStudentDomainPractice(stu, 'segmenting', wordId));
  };

  const handleVowelSorted = (cardId: string) => {
    setProgress((prev) => ({
      ...prev,
      vowelsSorted: addUniqueItem(prev.vowelsSorted, cardId),
    }));
    updateActiveStudent((stu) => recordStudentDomainPractice(stu, 'vowel-patterns', cardId));
  };

  const handleStageAssessmentPassed = (stage: number) => {
    setProgress((prev) => ({
      ...prev,
      stageAssessmentsPassed: addUniqueNumber(prev.stageAssessmentsPassed, stage),
    }));
    updateActiveStudent((stu) => {
      const isNew = !stu.stagesCompleted.includes(stage);
      return {
        ...stu,
        stagesCompleted: addUniqueNumber(stu.stagesCompleted, stage),
        starsEarned: stu.starsEarned + (isNew ? 2 : 0),
      };
    });
  };

  const handleWordRead = (word: string) => {
    setProgress((prev) => ({
      ...prev,
      wordsRead: addUniqueItem(prev.wordsRead, word),
    }));
    updateActiveStudent((stu) => ({
      ...stu,
      wordsReadCorrectly: addUniqueItem(stu.wordsReadCorrectly, word),
    }));
  };

  const handlePassageCompleted = (passageId: string) => {
    setProgress((prev) => ({
      ...prev,
      passagesCompleted: addUniqueItem(prev.passagesCompleted, passageId),
    }));
    updateActiveStudent((stu) => {
      const updated = recordStudentDomainPractice(stu, 'comprehension', passageId);
      const isNew = !stu.passagesCompleted.includes(passageId);
      return {
        ...updated,
        passagesCompleted: addUniqueItem(stu.passagesCompleted, passageId),
        starsEarned: stu.starsEarned + (isNew ? 2 : 0),
      };
    });
  };

  const handleSaveOfflinePack = (packId: string) => {
    setProgress((prev) => ({
      ...prev,
      offlinePacksSaved: addUniqueItem(prev.offlinePacksSaved, packId),
    }));
  };

  const handleRemoveOfflinePack = (packId: string) => {
    setProgress((prev) => ({
      ...prev,
      offlinePacksSaved: prev.offlinePacksSaved.filter((id) => id !== packId),
    }));
  };

  const handleGameComplete = (gameId: GameKey, score: number, total = 6) => {
    const ratio = total > 0 ? score / total : 0;
    const earnedStars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
    setProgress((prev) => {
      const current = prev.gameScores[gameId] ?? { best: 0, played: 0, stars: 0 };
      return {
        ...prev,
        gameScores: {
          ...prev.gameScores,
          [gameId]: {
            best: Math.max(current.best, score),
            played: current.played + 1,
            stars: current.stars + earnedStars,
          },
        },
      };
    });
    updateActiveStudent((stu) => ({
      ...stu,
      starsEarned: stu.starsEarned + earnedStars,
    }));
  };

  const handleAudioSpeedChange = (speed: AudioSpeed) => {
    setProgress((prev) => ({ ...prev, audioSpeed: speed }));
  };

  const handleAccentChange = (accent: EnglishAccent) => {
    setAudioAccent(accent);
    setProgress((prev) => ({ ...prev, accent }));
  };

  const handleSoundEffectsToggle = (enabled: boolean) => {
    setProgress((prev) => ({ ...prev, soundEffectsEnabled: enabled }));
  };

  const handleResetProgress = () => {
    setProgress(resetProgressStorage());
  };

  // Classroom & Teacher Management Handlers
  const handleAddClass = (name: string, gradeLabel: string) => {
    setClassroom((prev) => ({
      ...prev,
      classes: [
        ...prev.classes,
        {
          id: createId('class'),
          name,
          gradeLabel,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleDeleteClass = (classId: string) => {
    setClassroom((prev) => {
      if (prev.classes.length <= 1) return prev;
      const remaining = prev.classes.filter((c) => c.id !== classId);
      const fallbackId = remaining[0].id;
      return {
        ...prev,
        classes: remaining,
        students: prev.students.map((s) =>
          s.classId === classId ? { ...s, classId: fallbackId } : s
        ),
      };
    });
  };

  const handleAddStudent = (name: string, classId: string, notes?: string) => {
    const newStu: StudentRecord = {
      id: createId('stu'),
      name,
      classId,
      createdAt: new Date().toISOString(),
      readingLevel: 'Pre-Reader',
      completedLessons: [],
      stagesCompleted: [],
      soundsMastered: [],
      soundsNeedsPractice: [],
      wordsReadCorrectly: [],
      passagesCompleted: [],
      starsEarned: 0,
      practiceByDomain: {},
      notes,
    };
    setClassroom((prev) => ({
      ...prev,
      students: [...prev.students, newStu],
      activeStudentId: prev.activeStudentId ?? newStu.id,
    }));
  };

  const handleUpdateStudent = (
    studentId: string,
    updates: Partial<Pick<StudentRecord, 'name' | 'classId' | 'notes'>>
  ) => {
    setClassroom((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, ...updates } : s
      ),
    }));
  };

  const handleDeleteStudent = (studentId: string) => {
    setClassroom((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
      assessments: prev.assessments.filter((a) => a.studentId !== studentId),
      activeStudentId: prev.activeStudentId === studentId ? null : prev.activeStudentId,
    }));
  };

  const handleSetActiveStudent = (studentId: string | null) => {
    setClassroom((prev) => ({ ...prev, activeStudentId: studentId }));
  };

  const handleSaveAssessmentAttempt = (
    attempt: Omit<AssessmentAttempt, 'id' | 'date'>
  ) => {
    const newAttempt: AssessmentAttempt = {
      ...attempt,
      id: createId('att'),
      date: new Date().toISOString(),
    };
    setClassroom((prev) => {
      const updatedStudents = prev.students.map((stu) => {
        if (stu.id !== attempt.studentId) return stu;
        const isSoundDomain =
          attempt.domain === 'letter-sound' ||
          attempt.domain === 'phoneme-id' ||
          attempt.domain === 'digraphs';
        const isWordDomain =
          attempt.domain === 'word-blending' ||
          attempt.domain === 'oral-blending' ||
          attempt.domain === 'spelling';
        const nextNeeds = isSoundDomain
          ? Array.from(
              new Set([
                ...stu.soundsNeedsPractice.filter((x) => !attempt.itemsCorrect.includes(x)),
                ...attempt.itemsIncorrect,
              ])
            )
          : stu.soundsNeedsPractice;
        const nextMastered = isSoundDomain
          ? Array.from(new Set([...stu.soundsMastered, ...attempt.itemsCorrect])).filter(
              (x) => !nextNeeds.includes(x)
            )
          : stu.soundsMastered;
        const nextWords = isWordDomain
          ? Array.from(new Set([...stu.wordsReadCorrectly, ...attempt.itemsCorrect]))
          : stu.wordsReadCorrectly;
        const bonusStars = attempt.accuracy >= 80 ? 2 : 1;
        return {
          ...stu,
          soundsMastered: nextMastered,
          soundsNeedsPractice: nextNeeds,
          wordsReadCorrectly: nextWords,
          starsEarned: stu.starsEarned + bonusStars,
        };
      });

      return {
        ...prev,
        students: updatedStudents,
        assessments: [...prev.assessments, newAttempt],
      };
    });
  };

  const handleSetSupportLanguage = (lang: TeacherSupportLanguage) => {
    setClassroom((prev) => ({ ...prev, supportLanguage: lang }));
  };

  const handleExportBackup = () => {
    if (typeof window === 'undefined') return;
    const nowIso = new Date().toISOString();
    const snapshot: ClassroomState = { ...classroom, lastBackupAt: nowIso };
    setClassroom(snapshot);
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `winkey-words-classroom-backup-${nowIso.slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportBackup = (parsed: ClassroomState) => {
    setClassroom({
      classes: parsed.classes,
      students: parsed.students,
      assessments: parsed.assessments,
      activeStudentId: parsed.activeStudentId ?? parsed.students[0]?.id ?? null,
      supportLanguage: parsed.supportLanguage === 'ur' ? 'ur' : 'en',
      lastBackupAt: new Date().toISOString(),
    });
  };

  const handleLoadSampleClass = () => {
    setClassroom(createSampleDemoData());
  };

  const handleClearAllClassroom = () => {
    setClassroom(DEFAULT_CLASSROOM_STATE);
  };

  const navLinks: Array<{ id: AppSection; label: string }> = [
    { id: 'dashboard', label: 'Home' },
    { id: 'lessons', label: 'Adventure Map' },
    { id: 'sound-library', label: 'Sounds' },
    { id: 'reading', label: 'Reading' },
    { id: 'games', label: 'Games' },
  ];

  const activeStudentObj =
    classroom.students.find((s) => s.id === classroom.activeStudentId) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className={`bg-white/95 backdrop-blur-xs border-b-2 sticky top-0 z-30 print:hidden ${
          mode === 'teacher' ? 'border-[#CBD5E1]' : 'border-[#20BFA9]/25'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="cursor-pointer whitespace-nowrap shrink-0 flex items-center"
            aria-label="Winkey Words Home"
          >
            <WinkeyWordsLogo tone={mode} />
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navLinks.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                    active
                      ? mode === 'teacher'
                        ? 'text-[#3979E8] border-[#3979E8]'
                        : 'text-[#20BFA9] border-[#20BFA9]'
                      : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:border-[#3979E8]/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (mode === 'teacher') {
                  setTeacherHubTab('dashboard');
                  handleNavigate('teacher-hub');
                } else {
                  handleNavigate('lessons', activeStage);
                }
              }}
              className={`btn-tactile hidden sm:inline-flex min-h-[40px] px-4 py-2 rounded-xl text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'teacher'
                  ? 'bg-[#3979E8] hover:bg-[#2557B8] border-b-3 border-b-[#1D4ED8]'
                  : 'bg-[#20BFA9] hover:bg-[#179E8C] border-b-3 border-b-[#0F766E]'
              }`}
            >
              {mode === 'teacher' ? 'Teacher Hub' : 'Start Learning'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-[44px] min-h-[44px] rounded-xl border border-[#CBD5E1] bg-white flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full text-left min-h-[44px] px-4 py-2.5 rounded-xl text-base font-semibold cursor-pointer ${
                  section === item.id
                    ? 'bg-[#CCFBF1] text-[#0F766E]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setTeacherHubTab('dashboard');
                handleNavigate('teacher-hub');
              }}
              className="w-full text-left min-h-[44px] px-4 py-2.5 rounded-xl text-base font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Teacher Classroom Hub
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('teacher-resources')}
              className="w-full text-left min-h-[44px] px-4 py-2.5 rounded-xl text-base font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Printable A4 &amp; Offline Packs
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="w-full text-left min-h-[44px] px-4 py-2.5 rounded-xl text-base font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Student Progress &amp; Badges
            </button>
          </div>
        )}
      </header>

      {/* Workspace Toolbar (visible when inside any module) */}
      {section !== 'dashboard' && (
        <div className="bg-white border-b border-[#E2E8F0] print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-sm font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTeacherHubTab('dashboard');
                  handleNavigate('teacher-hub');
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  section === 'teacher-hub'
                    ? 'bg-[#CCFBF1] text-[#0F766E]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Teacher Hub</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('teacher-resources')}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  section === 'teacher-resources'
                    ? 'bg-[#E0F2FE] text-[#0369A1]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>A4 &amp; Offline</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('progress')}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  section === 'progress'
                    ? 'bg-[#F3E8FF] text-[#6D28D9]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
                <span>Progress</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {classroom.students.length > 0 && (
                <select
                  aria-label="Active student profile"
                  value={classroom.activeStudentId ?? ''}
                  onChange={(e) => handleSetActiveStudent(e.target.value || null)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0F172A]"
                >
                  <option value="">Whole Class (No Student Selected)</option>
                  {classroom.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      Active: {s.name}
                    </option>
                  ))}
                </select>
              )}

              <PWAInstallButton />

              {/* Consistent English Accent Toggle */}
              <button
                type="button"
                onClick={() =>
                  handleAccentChange(progress.accent === 'en-GB' ? 'en-US' : 'en-GB')
                }
                title="Switch consistent English accent across lessons"
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs sm:text-sm font-semibold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
                <span>Accent: {progress.accent === 'en-GB' ? 'UK (en-GB)' : 'US (en-US)'}</span>
              </button>

              {/* Audio Speed Toggle */}
              <button
                type="button"
                onClick={() =>
                  handleAudioSpeedChange(progress.audioSpeed === 'normal' ? 'slow' : 'normal')
                }
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs sm:text-sm font-semibold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Gauge className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                <span>Voice: {progress.audioSpeed === 'slow' ? 'Slow' : 'Normal'}</span>
              </button>

              {/* Mode Switch */}
              <div
                className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]"
                role="group"
                aria-label="Learning mode"
              >
                <button
                  type="button"
                  onClick={() => setMode('student')}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    mode === 'student' ? 'bg-[#0D9488] text-white' : 'text-[#475569]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('teacher')}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    mode === 'teacher' ? 'bg-[#7C3AED] text-white' : 'text-[#475569]'
                  }`}
                >
                  <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Teacher</span>
                </button>
              </div>
            </div>
          </div>
          {activeStudentObj && section !== 'teacher-hub' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2.5 text-xs font-semibold text-[#0F766E]">
              Recording classroom practice &amp; stars for: {activeStudentObj.name}
            </div>
          )}
        </div>
      )}

      {/* Main Content Container (padded bottom on mobile for bottom navigation bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-24 md:pb-10">
        {section === 'dashboard' && (
          <DashboardView
            mode={mode}
            onModeChange={setMode}
            onNavigate={handleNavigate}
            onLaunchPresentationMode={handleLaunchPresentationMode}
            studentCount={classroom.students.length}
            progress={progress}
          />
        )}

        {section === 'lessons' && (
          <PhonicsLessonsView
            activeStage={activeStage}
            onSelectStage={(st) => setActiveStage(st)}
            mode={mode}
            audioSpeed={progress.audioSpeed}
            progress={progress}
            supportLanguage={classroom.supportLanguage}
            openMapNonce={openMapNonce}
            openLessonNonce={openLessonNonce}
            onCompleteLesson={handleCompleteLesson}
            onSoundHeard={handleSoundHeard}
            onWordBlended={handleWordBlended}
            onWordSegmented={handleWordSegmented}
            onVowelSorted={handleVowelSorted}
            onStageAssessmentPassed={handleStageAssessmentPassed}
          />
        )}

        {section === 'sound-library' && (
          <SoundLibraryView
            mode={mode}
            audioSpeed={progress.audioSpeed}
            soundsListened={progress.soundsListened}
            onSoundHeard={handleSoundHeard}
            openPresentationNonce={openPresentationNonce}
            activeStudent={activeStudentObj}
            studentAssessments={classroom.assessments}
            weakPhonemeKeys={
              activeStudentObj
                ? extractWeakPhonemeKeys(activeStudentObj, classroom.assessments)
                : []
            }
          />
        )}

        {section === 'reading' && (
          <ReadingPracticeView
            mode={mode}
            audioSpeed={progress.audioSpeed}
            wordsRead={progress.wordsRead}
            passagesCompleted={progress.passagesCompleted}
            onWordRead={handleWordRead}
            onPassageCompleted={handlePassageCompleted}
          />
        )}

        {section === 'games' && (
          <LearningGamesView
            audioSpeed={progress.audioSpeed}
            progress={progress}
            onGameComplete={handleGameComplete}
          />
        )}

        {section === 'teacher-hub' && (
          <TeacherHubView
            classroom={classroom}
            audioSpeed={progress.audioSpeed}
            accent={progress.accent}
            globalLessonsCompleted={progress.completedLessons.length}
            globalStagesCompleted={progress.stageAssessmentsPassed.length}
            initialTab={teacherHubTab}
            onAudioSpeedChange={handleAudioSpeedChange}
            onAccentChange={handleAccentChange}
            onAddClass={handleAddClass}
            onDeleteClass={handleDeleteClass}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onSetActiveStudent={handleSetActiveStudent}
            onSaveAttempt={handleSaveAssessmentAttempt}
            onSetSupportLanguage={handleSetSupportLanguage}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onLoadSampleClass={handleLoadSampleClass}
            onClearAllClassroom={handleClearAllClassroom}
            onNavigateApp={handleNavigate}
            onLaunchPresentationMode={handleLaunchPresentationMode}
          />
        )}

        {section === 'teacher-resources' && (
          <TeacherResourcesView
            audioSpeed={progress.audioSpeed}
            offlinePacksSaved={progress.offlinePacksSaved}
            supportLanguage={classroom.supportLanguage}
            onSaveOfflinePack={handleSaveOfflinePack}
            onRemoveOfflinePack={handleRemoveOfflinePack}
            onLaunchPresentationMode={handleLaunchPresentationMode}
            onOpenTeacherHub={() => {
              setTeacherHubTab('dashboard');
              handleNavigate('teacher-hub');
            }}
            onOpenStudentReports={() => {
              setTeacherHubTab('reports');
              handleNavigate('teacher-hub');
            }}
            onOpenAudioStudio={() => {
              setTeacherHubTab('audio');
              handleNavigate('teacher-hub');
            }}
          />
        )}

        {section === 'progress' && (
          <StudentProgressView
            progress={progress}
            onAudioSpeedChange={handleAudioSpeedChange}
            onAccentChange={handleAccentChange}
            onSoundEffectsToggle={handleSoundEffectsToggle}
            onResetProgress={handleResetProgress}
            onOpenStage={(stage) => handleNavigate('lessons', stage)}
            onOpenOfflineResources={() => handleNavigate('teacher-resources')}
          />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="bg-white border-t border-[#E2E8F0] py-6 pb-24 md:pb-6 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#64748B]">
          <p className="font-semibold text-[#475569]">
            Winkey Words · Every Word Opens a World. ·{' '}
            <a
              href="https://winkeywords.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0F766E] hover:underline"
            >
              winkeywords.com
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setTeacherHubTab('dashboard');
                handleNavigate('teacher-hub');
              }}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Teacher Classroom Hub
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('teacher-resources')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              A4 &amp; Offline Packs
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Student Progress
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t-2 border-[#20BFA9]/25 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] grid grid-cols-5 items-center px-1 print:hidden"
      >
        {(
          [
            { id: 'dashboard' as AppSection, label: 'Home', icon: Home, activeColor: 'text-[#0F766E] bg-[#E6FAF7]' },
            { id: 'lessons' as AppSection, label: 'Map', icon: Map, activeColor: 'text-[#3979E8] bg-[#EFF6FF]' },
            { id: 'sound-library' as AppSection, label: 'Sounds', icon: Volume2, activeColor: 'text-[#6D56C8] bg-[#F3F0FD]' },
            { id: 'reading' as AppSection, label: 'Read', icon: BookOpenCheck, activeColor: 'text-[#D64937] bg-[#FFF2F0]' },
            { id: 'games' as AppSection, label: 'Games', icon: Gamepad2, activeColor: 'text-[#9A6B04] bg-[#FFF9E6]' },
          ] as const
        ).map((item) => {
          const active = section === item.id;
          const IconComp = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`min-h-[48px] mx-0.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors cursor-pointer ${
                active ? item.activeColor : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <IconComp className="w-5 h-5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}
