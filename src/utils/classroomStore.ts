import { generateStudentRecommendations } from './recommendations';

export type MasteryStatus = 'Not Started' | 'Learning' | 'Practising' | 'Mastered';

export type AssessmentDomain =
  | 'letter-sound'
  | 'phoneme-id'
  | 'oral-blending'
  | 'word-blending'
  | 'segmenting'
  | 'spelling'
  | 'digraphs'
  | 'vowel-patterns'
  | 'sentence-reading'
  | 'comprehension';

export interface AssessmentDomainMeta {
  id: AssessmentDomain;
  label: string;
  shortLabel: string;
  description: string;
  targetStage: number;
}

export const ASSESSMENT_DOMAINS: AssessmentDomainMeta[] = [
  {
    id: 'letter-sound',
    label: 'Letter-Sound Recognition',
    shortLabel: 'Letter Sounds',
    description: 'Match lowercase and uppercase letters to their pure spoken phonemes.',
    targetStage: 1,
  },
  {
    id: 'phoneme-id',
    label: 'Phoneme Identification',
    shortLabel: 'Phoneme ID',
    description: 'Identify beginning, middle, and ending sounds in spoken words.',
    targetStage: 1,
  },
  {
    id: 'oral-blending',
    label: 'Oral Blending',
    shortLabel: 'Oral Blend',
    description: 'Join spoken isolated sounds smoothly into a complete word.',
    targetStage: 2,
  },
  {
    id: 'word-blending',
    label: 'Word Blending',
    shortLabel: 'Word Blend',
    description: 'Decode and blend printed CVC, CCVC, and CVCC words.',
    targetStage: 3,
  },
  {
    id: 'segmenting',
    label: 'Segmenting',
    shortLabel: 'Segmenting',
    description: 'Break whole words into separate sounds using sound boxes.',
    targetStage: 4,
  },
  {
    id: 'spelling',
    label: 'Spelling & Encoding',
    shortLabel: 'Spelling',
    description: 'Spell short vowel, Silent E, and blend words from spoken sounds.',
    targetStage: 6,
  },
  {
    id: 'digraphs',
    label: 'Digraph Recognition',
    shortLabel: 'Digraphs',
    description: 'Recognise two-letter consonant teams (sh, ch, th, wh, ph, ck, ng).',
    targetStage: 9,
  },
  {
    id: 'vowel-patterns',
    label: 'Vowel Patterns',
    shortLabel: 'Vowel Patterns',
    description: 'Distinguish short vowels, Silent E, vowel teams, diphthongs, and R-controlled vowels.',
    targetStage: 13,
  },
  {
    id: 'sentence-reading',
    label: 'Sentence Reading',
    shortLabel: 'Sentences',
    description: 'Read decodable sentences aloud smoothly and accurately.',
    targetStage: 20,
  },
  {
    id: 'comprehension',
    label: 'Reading Comprehension',
    shortLabel: 'Comprehension',
    description: 'Answer meaning and detail questions about short decodable passages.',
    targetStage: 20,
  },
];

export interface ClassroomGroup {
  id: string;
  name: string;
  gradeLabel: string;
  createdAt: string;
}

export interface AssessmentAttempt {
  id: string;
  studentId: string;
  domain: AssessmentDomain;
  mode: 'quiz' | 'oral-check';
  score: number;
  total: number;
  accuracy: number;
  itemsCorrect: string[];
  itemsIncorrect: string[];
  teacherNote?: string;
  date: string;
}

export interface DomainPracticeLog {
  sessions: number;
  correctItems: string[];
  struggledItems: string[];
}

export interface StudentRecord {
  id: string;
  name: string;
  classId: string;
  createdAt: string;
  readingLevel: 'Pre-Reader' | 'Stage 1–5 Foundations' | 'Stage 6–12 Intermediate' | 'Stage 13–20 Fluent';
  completedLessons: string[];
  stagesCompleted: number[];
  soundsMastered: string[];
  soundsNeedsPractice: string[];
  wordsReadCorrectly: string[];
  passagesCompleted: string[];
  starsEarned: number;
  practiceByDomain: Partial<Record<AssessmentDomain, DomainPracticeLog>>;
  notes?: string;
}

export type TeacherSupportLanguage = 'en' | 'ur';

export interface ClassroomState {
  classes: ClassroomGroup[];
  students: StudentRecord[];
  assessments: AssessmentAttempt[];
  activeStudentId: string | null;
  supportLanguage: TeacherSupportLanguage;
  lastBackupAt: string | null;
}

export interface RecommendationItem {
  id: string;
  title: string;
  reason: string;
  actionLabel: string;
  targetSection: 'lessons' | 'sound-library' | 'reading' | 'games';
  targetStage?: number;
  priority: 'high' | 'medium' | 'steady';
}

export interface StudentReportSummary {
  student: StudentRecord;
  domainStatuses: Record<
    AssessmentDomain,
    {
      status: MasteryStatus;
      evidenceCount: number;
      avgAccuracy: number;
      lastChecked: string | null;
    }
  >;
  soundsMastered: string[];
  soundsRequiringPractice: string[];
  wordsReadCorrectly: string[];
  blendingPerformance: { status: MasteryStatus; accuracy: number; evidenceCount: number };
  segmentingPerformance: { status: MasteryStatus; accuracy: number; evidenceCount: number };
  overallReadingLevel: string;
  needsSupport: boolean;
  recommendations: RecommendationItem[];
  nextSuggestedActivity: RecommendationItem;
}

const CLASSROOM_STORAGE_KEY = 'phonicspal_classroom_v1';

export const DEFAULT_CLASSROOM_STATE: ClassroomState = {
  classes: [
    {
      id: 'class-1a',
      name: 'Class 1A',
      gradeLabel: 'Class 1 · Foundations',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  students: [],
  assessments: [],
  activeStudentId: null,
  supportLanguage: 'en',
  lastBackupAt: null,
};

export function loadClassroomState(): ClassroomState {
  if (typeof window === 'undefined') return DEFAULT_CLASSROOM_STATE;
  try {
    const raw = window.localStorage.getItem(CLASSROOM_STORAGE_KEY);
    if (!raw) return DEFAULT_CLASSROOM_STATE;
    const parsed = JSON.parse(raw) as Partial<ClassroomState>;
    return {
      classes: Array.isArray(parsed.classes) && parsed.classes.length > 0 ? parsed.classes : DEFAULT_CLASSROOM_STATE.classes,
      students: Array.isArray(parsed.students) ? parsed.students : [],
      assessments: Array.isArray(parsed.assessments) ? parsed.assessments : [],
      activeStudentId: parsed.activeStudentId ?? null,
      supportLanguage: parsed.supportLanguage === 'ur' ? 'ur' : 'en',
      lastBackupAt: parsed.lastBackupAt ?? null,
    };
  } catch {
    return DEFAULT_CLASSROOM_STATE;
  }
}

export function saveClassroomState(state: ClassroomState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLASSROOM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful no-op on quota limit
  }
}

function uniqueStrings(list: string[]): string[] {
  return Array.from(new Set(list));
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Mastery requires repeated evidence across at least 2 sessions/assessments
 * with >= 80% average accuracy so one lucky answer never marks a skill Mastered.
 */
export function computeDomainMastery(
  attempts: AssessmentAttempt[],
  practice?: DomainPracticeLog
): {
  status: MasteryStatus;
  evidenceCount: number;
  avgAccuracy: number;
  lastChecked: string | null;
} {
  const practiceSessions = practice?.sessions ?? 0;
  const totalEvidence = attempts.length + practiceSessions;

  if (totalEvidence === 0) {
    return { status: 'Not Started', evidenceCount: 0, avgAccuracy: 0, lastChecked: null };
  }

  let avgAccuracy = 0;
  if (attempts.length > 0) {
    avgAccuracy = Math.round(
      attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length
    );
  } else if (practice) {
    const c = practice.correctItems.length;
    const s = practice.struggledItems.length;
    avgAccuracy = c + s > 0 ? Math.round((c / (c + s)) * 100) : 70;
  }

  const lastChecked = attempts.length > 0 ? attempts[attempts.length - 1].date : null;

  const strongSessions = attempts.filter((a) => a.accuracy >= 80).length;

  // Repeated evidence check: at least 2 assessments >= 80%, OR 1 strong assessment + >= 1 practice session with avg >= 80%
  if (
    avgAccuracy >= 80 &&
    (strongSessions >= 2 || (strongSessions >= 1 && practiceSessions >= 1 && totalEvidence >= 2))
  ) {
    return { status: 'Mastered', evidenceCount: totalEvidence, avgAccuracy, lastChecked };
  }

  if (avgAccuracy >= 65 || totalEvidence >= 2) {
    return { status: 'Practising', evidenceCount: totalEvidence, avgAccuracy, lastChecked };
  }

  return { status: 'Learning', evidenceCount: totalEvidence, avgAccuracy, lastChecked };
}

export function buildStudentReport(
  student: StudentRecord,
  allAssessments: AssessmentAttempt[]
): StudentReportSummary {
  const studentAssessments = allAssessments.filter((a) => a.studentId === student.id);

  const domainStatuses = {} as StudentReportSummary['domainStatuses'];
  for (const meta of ASSESSMENT_DOMAINS) {
    const domainAttempts = studentAssessments.filter((a) => a.domain === meta.id);
    const practice = student.practiceByDomain[meta.id];
    domainStatuses[meta.id] = computeDomainMastery(domainAttempts, practice);
  }

  const masteredFromAssessments: string[] = [];
  const struggledFromAssessments: string[] = [];
  for (const attempt of studentAssessments) {
    if (attempt.domain === 'letter-sound' || attempt.domain === 'phoneme-id' || attempt.domain === 'digraphs') {
      masteredFromAssessments.push(...attempt.itemsCorrect);
      struggledFromAssessments.push(...attempt.itemsIncorrect);
    }
  }

  // Only list as mastered if not currently struggling on recent assessment
  const recentStruggleSet = new Set([...student.soundsNeedsPractice, ...struggledFromAssessments]);
  const soundsMastered = uniqueStrings([...student.soundsMastered, ...masteredFromAssessments]).filter(
    (s) => !recentStruggleSet.has(s)
  );
  const soundsRequiringPractice = uniqueStrings([
    ...student.soundsNeedsPractice,
    ...struggledFromAssessments,
  ]);

  const blendCombined = {
    oral: domainStatuses['oral-blending'],
    word: domainStatuses['word-blending'],
  };
  const blendEvidence = blendCombined.oral.evidenceCount + blendCombined.word.evidenceCount;
  const blendAvg =
    blendCombined.oral.evidenceCount > 0 && blendCombined.word.evidenceCount > 0
      ? Math.round((blendCombined.oral.avgAccuracy + blendCombined.word.avgAccuracy) / 2)
      : blendCombined.word.evidenceCount > 0
      ? blendCombined.word.avgAccuracy
      : blendCombined.oral.avgAccuracy;
  const blendStatus: MasteryStatus =
    blendCombined.word.status === 'Mastered' && blendCombined.oral.status === 'Mastered'
      ? 'Mastered'
      : blendEvidence === 0
      ? 'Not Started'
      : blendAvg >= 65
      ? 'Practising'
      : 'Learning';

  const segStatus = domainStatuses.segmenting;

  // Automatic Practice Recommendations based on assessment + practice evidence
  const recommendations = generateStudentRecommendations(
    student,
    domainStatuses,
    soundsRequiringPractice
  );

  const hasLowDomain = Object.values(domainStatuses).some(
    (d) => d.evidenceCount > 0 && (d.status === 'Learning' || d.avgAccuracy < 65)
  );
  const needsSupport = hasLowDomain || soundsRequiringPractice.length >= 3;

  const masteredDomainsCount = Object.values(domainStatuses).filter((d) => d.status === 'Mastered').length;
  const overallReadingLevel =
    masteredDomainsCount >= 8 || student.stagesCompleted.some((s) => s >= 13)
      ? 'Stage 13–20 Fluent'
      : masteredDomainsCount >= 4 || student.stagesCompleted.some((s) => s >= 6)
      ? 'Stage 6–12 Intermediate'
      : student.completedLessons.length >= 3 || studentAssessments.length > 0
      ? 'Stage 1–5 Foundations'
      : student.readingLevel;

  return {
    student,
    domainStatuses,
    soundsMastered,
    soundsRequiringPractice,
    wordsReadCorrectly: student.wordsReadCorrectly,
    blendingPerformance: {
      status: blendStatus,
      accuracy: blendAvg,
      evidenceCount: blendEvidence,
    },
    segmentingPerformance: {
      status: segStatus.status,
      accuracy: segStatus.avgAccuracy,
      evidenceCount: segStatus.evidenceCount,
    },
    overallReadingLevel,
    needsSupport,
    recommendations,
    nextSuggestedActivity: recommendations[0],
  };
}

export function createSampleDemoData(): ClassroomState {
  const class1Id = 'class-1a';
  const class2Id = 'class-2b';
  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 86400000 * 3).toISOString();

  const s1Id = 'stu-amina';
  const s2Id = 'stu-bilal';
  const s3Id = 'stu-sana';

  return {
    classes: [
      { id: class1Id, name: 'Class 1A', gradeLabel: 'Class 1 · Foundations', createdAt: earlier },
      { id: class2Id, name: 'Class 2B', gradeLabel: 'Class 2 · Intermediate', createdAt: earlier },
    ],
    students: [
      {
        id: s1Id,
        name: 'Amina',
        classId: class1Id,
        createdAt: earlier,
        readingLevel: 'Stage 1–5 Foundations',
        completedLessons: ['letter-m', 'letter-s', 'letter-f', 'letter-a', 'letter-p', 'letter-t', 'letter-c', 'letter-i', 'letter-n', 'letter-d'],
        stagesCompleted: [1, 2, 3, 4],
        soundsMastered: ['/m/', '/s/', '/f/', '/a/', '/p/', '/t/'],
        soundsNeedsPractice: [],
        wordsReadCorrectly: ['MAT', 'SAT', 'PIN', 'SUN', 'CAT', 'MAP'],
        passagesCompleted: ['story-cat-mat', 'story-sun-dog'],
        starsEarned: 14,
        practiceByDomain: {
          'letter-sound': { sessions: 2, correctItems: ['/m/', '/s/', '/a/', '/t/'], struggledItems: [] },
          'oral-blending': { sessions: 2, correctItems: ['SUN', 'MAT'], struggledItems: [] },
        },
      },
      {
        id: s2Id,
        name: 'Bilal',
        classId: class1Id,
        createdAt: earlier,
        readingLevel: 'Stage 1–5 Foundations',
        completedLessons: ['letter-m', 'letter-s', 'letter-f', 'letter-a'],
        stagesCompleted: [1],
        soundsMastered: ['/m/', '/s/', '/a/'],
        soundsNeedsPractice: ['/f/', '/d/', '/i/'],
        wordsReadCorrectly: ['SAM', 'MAT'],
        passagesCompleted: [],
        starsEarned: 5,
        practiceByDomain: {
          'letter-sound': { sessions: 1, correctItems: ['/m/', '/s/'], struggledItems: ['/f/', '/d/'] },
        },
      },
      {
        id: s3Id,
        name: 'Sana',
        classId: class2Id,
        createdAt: earlier,
        readingLevel: 'Stage 6–12 Intermediate',
        completedLessons: ['letter-m', 'letter-s', 'letter-f', 'letter-a', 'letter-p', 'letter-t', 'letter-c', 'letter-i', 'letter-n', 'letter-d'],
        stagesCompleted: [1, 2, 3, 4, 5, 6, 7, 9],
        soundsMastered: ['/m/', '/s/', '/a/', 'sh', 'ch'],
        soundsNeedsPractice: ['oa'],
        wordsReadCorrectly: ['KITE', 'CAPE', 'SHIP', 'FROG', 'CHAT'],
        passagesCompleted: ['story-cat-mat', 'story-sun-dog', 'story-kite-cape', 'story-frog-ship'],
        starsEarned: 22,
        practiceByDomain: {
          digraphs: { sessions: 2, correctItems: ['sh', 'ch', 'th'], struggledItems: [] },
          spelling: { sessions: 1, correctItems: ['KITE'], struggledItems: ['BOAT'] },
        },
      },
    ],
    assessments: [
      {
        id: 'att-1',
        studentId: s1Id,
        domain: 'letter-sound',
        mode: 'oral-check',
        score: 5,
        total: 5,
        accuracy: 100,
        itemsCorrect: ['/m/', '/s/', '/a/', '/p/', '/t/'],
        itemsIncorrect: [],
        date: earlier,
      },
      {
        id: 'att-2',
        studentId: s1Id,
        domain: 'letter-sound',
        mode: 'quiz',
        score: 5,
        total: 5,
        accuracy: 100,
        itemsCorrect: ['/f/', '/c/', '/i/', '/n/', '/d/'],
        itemsIncorrect: [],
        date: now,
      },
      {
        id: 'att-3',
        studentId: s2Id,
        domain: 'letter-sound',
        mode: 'oral-check',
        score: 2,
        total: 5,
        accuracy: 40,
        itemsCorrect: ['/m/', '/s/'],
        itemsIncorrect: ['/f/', '/d/', '/i/'],
        teacherNote: 'Needs extra listening practice between /f/ and /v/ and short /i/.',
        date: now,
      },
      {
        id: 'att-4',
        studentId: s2Id,
        domain: 'oral-blending',
        mode: 'quiz',
        score: 2,
        total: 5,
        accuracy: 40,
        itemsCorrect: ['SUN', 'MAT'],
        itemsIncorrect: ['PIN', 'DOG', 'CUP'],
        date: now,
      },
      {
        id: 'att-5',
        studentId: s3Id,
        domain: 'digraphs',
        mode: 'quiz',
        score: 5,
        total: 5,
        accuracy: 100,
        itemsCorrect: ['sh', 'ch', 'th', 'wh', 'ck'],
        itemsIncorrect: [],
        date: earlier,
      },
      {
        id: 'att-6',
        studentId: s3Id,
        domain: 'spelling',
        mode: 'oral-check',
        score: 3,
        total: 5,
        accuracy: 60,
        itemsCorrect: ['KITE', 'SHIP', 'FROG'],
        itemsIncorrect: ['BOAT', 'RAIN'],
        date: now,
      },
    ],
    activeStudentId: s1Id,
    supportLanguage: 'en',
    lastBackupAt: null,
  };
}
