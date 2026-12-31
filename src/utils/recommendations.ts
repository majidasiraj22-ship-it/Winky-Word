// Pure recommendation & weak-phoneme extraction helpers for Winkey Words
// Connects assessment results (assessmentBank.ts / classroomStore.ts) directly to Review Decks.

import { resolvePhonemeCatalogEntry } from '../data/audioCatalog';
import { FlashcardItem } from '../data/phase2PhonicsData';
import type {
  AssessmentAttempt,
  AssessmentDomain,
  MasteryStatus,
  RecommendationItem,
  StudentRecord,
} from './classroomStore';

export interface DomainStatusMapEntry {
  status: MasteryStatus;
  evidenceCount: number;
  avgAccuracy: number;
  lastChecked: string | null;
}

export type DomainStatusMap = Record<AssessmentDomain, DomainStatusMapEntry>;

function normalizeToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z_]/g, '');
}

/**
 * Extracts normalized weak phoneme/pattern keys from a student's flagged sounds
 * and incorrect assessment items (including matching words like KITE/SHIP/BOAT).
 */
export function extractWeakPhonemeKeys(
  student: StudentRecord,
  allAssessments: AssessmentAttempt[]
): string[] {
  const studentAssessments = allAssessments.filter((a) => a.studentId === student.id);
  const rawTokens: string[] = [...student.soundsNeedsPractice];

  for (const attempt of studentAssessments) {
    if (attempt.itemsIncorrect.length > 0) {
      rawTokens.push(...attempt.itemsIncorrect);
    }
    const domainPractice = student.practiceByDomain[attempt.domain];
    if (domainPractice && domainPractice.struggledItems.length > 0) {
      rawTokens.push(...domainPractice.struggledItems);
    }
  }

  for (const practice of Object.values(student.practiceByDomain)) {
    if (practice?.struggledItems?.length) {
      rawTokens.push(...practice.struggledItems);
    }
  }

  // Remove tokens that were corrected strictly in the most recent passing attempt for sound domains
  const result = new Set<string>();
  for (const token of rawTokens) {
    const clean = normalizeToken(token);
    if (!clean) continue;
    result.add(clean);
    const catalog = resolvePhonemeCatalogEntry(clean);
    if (catalog) {
      result.add(catalog.key);
    }
  }
  return Array.from(result);
}

/**
 * Matches flashcards relevant to the student's weak phonemes, patterns, or struggled words.
 */
export function buildReviewDeckCards<T extends FlashcardItem>(
  student: StudentRecord | null,
  allAssessments: AssessmentAttempt[],
  allCards: T[]
): T[] {
  if (!student) return [];
  const weakKeys = extractWeakPhonemeKeys(student, allAssessments);
  if (weakKeys.length === 0) return [];

  const weakSet = new Set(weakKeys);
  return allCards.filter((card) => {
    const cardPhoneme = normalizeToken(card.phonemeKey);
    const cardPattern = normalizeToken(card.pattern);
    const cardWord = normalizeToken(card.exampleWord);
    const moreWords = card.moreWords.map(normalizeToken);
    const blendParts = (card.blendParts ?? []).map(normalizeToken);
    const firstLetter = card.category === 'letter' ? cardPattern.slice(0, 1) : '';

    if (weakSet.has(cardPhoneme) || weakSet.has(cardPattern)) return true;
    if (firstLetter && weakSet.has(firstLetter)) return true;
    if (weakSet.has(cardWord)) return true;
    if (moreWords.some((w) => weakSet.has(w))) return true;
    if (blendParts.some((bp) => bp.length >= 2 && weakSet.has(bp))) return true;
    return false;
  });
}

export function generateStudentRecommendations(
  student: StudentRecord,
  domainStatuses: DomainStatusMap,
  soundsRequiringPractice: string[]
): RecommendationItem[] {
  const recommendations: RecommendationItem[] = [];

  const letterSound = domainStatuses['letter-sound'];
  const phonemeId = domainStatuses['phoneme-id'];
  const oralBlend = domainStatuses['oral-blending'];
  const wordBlend = domainStatuses['word-blending'];
  const segmenting = domainStatuses.segmenting;
  const spelling = domainStatuses.spelling;
  const digraphs = domainStatuses.digraphs;
  const vowelPatterns = domainStatuses['vowel-patterns'];
  const sentenceRead = domainStatuses['sentence-reading'];
  const comprehension = domainStatuses.comprehension;

  if (
    letterSound.status === 'Learning' ||
    phonemeId.status === 'Learning' ||
    soundsRequiringPractice.length >= 2 ||
    (letterSound.status === 'Not Started' && student.completedLessons.length < 5)
  ) {
    recommendations.push({
      id: 'rec-letter-sounds',
      title: 'Practise Letter Flashcards & Listen and Identify',
      reason:
        soundsRequiringPractice.length > 0
          ? `Needs extra sound practice on: ${soundsRequiringPractice.slice(0, 5).join(', ')}.`
          : 'Strengthen single-letter phoneme recognition before rapid blending.',
      actionLabel:
        soundsRequiringPractice.length > 0
          ? `Open Review Deck (${soundsRequiringPractice.length})`
          : 'Open Stage 1 & Sound Flashcards',
      targetSection: 'sound-library',
      priority: 'high',
    });
  }

  if (
    (letterSound.status === 'Practising' || letterSound.status === 'Mastered') &&
    (oralBlend.status === 'Learning' ||
      wordBlend.status === 'Learning' ||
      oralBlend.status === 'Not Started')
  ) {
    recommendations.push({
      id: 'rec-blending',
      title: 'Practise Oral Blending & CVC Word Building',
      reason: 'Knows letter sounds well; next step is sliding individual sounds together smoothly.',
      actionLabel: 'Open Stage 2 Oral Blending',
      targetSection: 'lessons',
      targetStage: 2,
      priority: 'high',
    });
  }

  if (
    spelling.status === 'Learning' ||
    segmenting.status === 'Learning' ||
    (spelling.evidenceCount > 0 && spelling.avgAccuracy < 75)
  ) {
    recommendations.push({
      id: 'rec-spelling-segmenting',
      title: 'Use Elkonin Sound Boxes & Missing Letter Game',
      reason: 'Spelling improves quickly when pupils count and map each sound into separate boxes.',
      actionLabel: 'Open Stage 4 Sound Boxes',
      targetSection: 'lessons',
      targetStage: 4,
      priority: 'high',
    });
  }

  if (digraphs.status === 'Learning' || vowelPatterns.status === 'Learning') {
    recommendations.push({
      id: 'rec-patterns',
      title: 'Review Digraphs, Silent E & Vowel Team Patterns',
      reason: 'Distinguish two-letter teams (sh, ch, th, ai, ee, oa) with colour-highlighted examples.',
      actionLabel: digraphs.status === 'Learning' ? 'Open Stage 9 Digraphs' : 'Open Stage 13 Vowel Teams',
      targetSection: 'lessons',
      targetStage: digraphs.status === 'Learning' ? 9 : 13,
      priority: 'medium',
    });
  }

  if (
    sentenceRead.status === 'Learning' ||
    comprehension.status === 'Learning' ||
    (sentenceRead.evidenceCount > 0 && sentenceRead.avgAccuracy < 75)
  ) {
    recommendations.push({
      id: 'rec-reading',
      title: 'Practise Decodable Passages with Supported Rereading',
      reason: 'Use word-by-word highlighting playback first, then reread independently and answer checks.',
      actionLabel: 'Open Reading Library',
      targetSection: 'reading',
      priority: 'high',
    });
  }

  if (recommendations.length === 0) {
    const nextStage = Math.min(
      20,
      Math.max(1, (student.stagesCompleted[student.stagesCompleted.length - 1] ?? 0) + 1)
    );
    recommendations.push({
      id: 'rec-next-stage',
      title: `Continue to Stage ${nextStage} & Play Reading Games`,
      reason: 'Steady progress across assessed skills — ready for the next structured phonics stage.',
      actionLabel: `Open Stage ${nextStage}`,
      targetSection: 'lessons',
      targetStage: nextStage,
      priority: 'steady',
    });
  }

  return recommendations;
}
