import { EnglishAccent } from '../data/audioCatalog';
import { AudioSpeed } from './phonicsAudio';

export interface GameStats {
  best: number;
  played: number;
  stars: number;
}

export type GameKey =
  | 'listenIdentify'
  | 'matchPicture'
  | 'buildWord'
  | 'soundDetective'
  | 'blendSounds'
  | 'missingLetter'
  | 'wordSorting'
  | 'readMatch'
  | 'syllableChallenge'
  | 'quickReading';

export interface PhonicsProgress {
  soundsListened: string[];
  completedLessons: string[];
  wordsBlended: string[];
  wordsSegmented: string[];
  vowelsSorted: string[];
  wordsRead: string[];
  stageAssessmentsPassed: number[];
  flashcardsViewed: string[];
  passagesCompleted: string[];
  offlinePacksSaved: string[];
  gameScores: Record<GameKey, GameStats>;
  audioSpeed: AudioSpeed;
  accent: EnglishAccent;
  soundEffectsEnabled: boolean;
  lastUpdated: string;
}

const STORAGE_KEY = 'phonicspal_progress_v1';

const EMPTY_STAT: GameStats = { best: 0, played: 0, stars: 0 };

export const DEFAULT_PROGRESS: PhonicsProgress = {
  soundsListened: [],
  completedLessons: [],
  wordsBlended: [],
  wordsSegmented: [],
  vowelsSorted: [],
  wordsRead: [],
  stageAssessmentsPassed: [],
  flashcardsViewed: [],
  passagesCompleted: [],
  offlinePacksSaved: [],
  gameScores: {
    listenIdentify: { ...EMPTY_STAT },
    matchPicture: { ...EMPTY_STAT },
    buildWord: { ...EMPTY_STAT },
    soundDetective: { ...EMPTY_STAT },
    blendSounds: { ...EMPTY_STAT },
    missingLetter: { ...EMPTY_STAT },
    wordSorting: { ...EMPTY_STAT },
    readMatch: { ...EMPTY_STAT },
    syllableChallenge: { ...EMPTY_STAT },
    quickReading: { ...EMPTY_STAT },
  },
  audioSpeed: 'normal',
  accent: 'en-GB',
  soundEffectsEnabled: true,
  lastUpdated: new Date().toISOString(),
};

export function loadProgress(): PhonicsProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PhonicsProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      accent: parsed.accent === 'en-US' ? 'en-US' : 'en-GB',
      stageAssessmentsPassed: parsed.stageAssessmentsPassed ?? [],
      flashcardsViewed: parsed.flashcardsViewed ?? [],
      passagesCompleted: parsed.passagesCompleted ?? [],
      offlinePacksSaved: parsed.offlinePacksSaved ?? [],
      gameScores: {
        listenIdentify: { ...EMPTY_STAT, ...parsed.gameScores?.listenIdentify },
        matchPicture: { ...EMPTY_STAT, ...parsed.gameScores?.matchPicture },
        buildWord: { ...EMPTY_STAT, ...parsed.gameScores?.buildWord },
        soundDetective: { ...EMPTY_STAT, ...parsed.gameScores?.soundDetective },
        blendSounds: { ...EMPTY_STAT, ...parsed.gameScores?.blendSounds },
        missingLetter: { ...EMPTY_STAT, ...parsed.gameScores?.missingLetter },
        wordSorting: { ...EMPTY_STAT, ...parsed.gameScores?.wordSorting },
        readMatch: { ...EMPTY_STAT, ...parsed.gameScores?.readMatch },
        syllableChallenge: { ...EMPTY_STAT, ...parsed.gameScores?.syllableChallenge },
        quickReading: { ...EMPTY_STAT, ...parsed.gameScores?.quickReading },
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PhonicsProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...progress, lastUpdated: new Date().toISOString() })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): PhonicsProgress {
  const fresh: PhonicsProgress = {
    ...DEFAULT_PROGRESS,
    lastUpdated: new Date().toISOString(),
  };
  saveProgress(fresh);
  return fresh;
}

export function addUniqueItem(list: string[], item: string): string[] {
  if (list.includes(item)) return list;
  return [...list, item];
}

export function addUniqueNumber(list: number[], item: number): number[] {
  if (list.includes(item)) return list;
  return [...list, item];
}
