// Unified Curriculum Types, Loader & Selectors for Winkey Words
// Single source of truth facade over:
// - phonicsData.ts (Stages 1–5, 26 letters, CVC words, short vowels, starter stories)
// - phase2PhonicsData.ts (Stages 6–20, blends, digraphs, trigraphs, vowel teams, passages, flashcards)
// - urduSupport.ts (Multilingual RTL teacher explanations & stage guides)
// - audioCatalog.ts (44-phoneme catalog & accent-aware path resolvers)

import {
  CORE_AUDIO_ASSET_SLOTS,
  EnglishAccent,
  PHONEMES_44_CATALOG,
  Phoneme44Entry,
  resolvePhonemeCatalogEntry,
} from './audioCatalog';
import {
  BEGINNING_BLENDS,
  CLOSED_SYLLABLES,
  CONSONANT_DIGRAPHS,
  CONTRACTIONS,
  DIPHTHONGS,
  ENDING_BLENDS,
  FlashcardItem,
  HIGH_FREQ_WORDS,
  OPEN_SYLLABLES,
  PHASE2_FLASHCARDS,
  PHASE2_STAGE_META,
  PREFIX_EXAMPLES,
  R_CONTROLLED,
  READING_LIBRARY_PASSAGES,
  ReadingLibraryPassage,
  SILENT_E_PAIRS,
  SUFFIX_EXAMPLES,
  SYLLABLE_DIVISION_WORDS,
  TRIGRAPHS,
  VOWEL_TEAMS,
} from './phase2PhonicsData';
import {
  CVC_WORDS,
  LetterLesson,
  READING_STORIES,
  SHORT_VOWELS,
  SOUND_LIBRARY_ITEMS,
  STAGE1_LETTERS,
  STAGE_SUMMARIES,
} from './phonicsData';
import {
  BILINGUAL_CONCEPT_CARDS,
  STAGE_URDU_GUIDES,
  SupportedLocaleKey,
  TEACHER_UI_BILINGUAL,
} from './urduSupport';

export type SupportLocale = 'en' | SupportedLocaleKey;

export type SoundButtonKind = 'dot' | 'bar' | 'split';

export interface SoundButton {
  id: string;
  grapheme: string;
  phonemeKey: string;
  label: string;
  kind: SoundButtonKind;
  isDigraphOrTeam: boolean;
}

export interface UnifiedCurriculumStage {
  stage: number;
  phase: 1 | 2;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  objective: string;
  teacherExplanation: string;
  multiSoundNote?: string;
  urduGuide?: { titleUr: string; noteUr: string };
}

export interface UnifiedFlashcard extends FlashcardItem {
  soundButtons: SoundButton[];
  stageHint: number;
  catalogEntry?: Phoneme44Entry;
}

export interface UnifiedReadingPassage extends ReadingLibraryPassage {
  source: 'phase2-library' | 'starter-story';
}

const KNOWN_DIGRAPHS_AND_TEAMS = new Set([
  'sh',
  'ch',
  'th',
  'thvoiced',
  'wh',
  'ph',
  'ng',
  'ck',
  'zh',
  'tch',
  'dge',
  'igh',
  'ai',
  'ay',
  'ae',
  'ee',
  'ea',
  'ey',
  'ie',
  'oa',
  'oe',
  'ow',
  'owlong',
  'ue',
  'oo',
  'ooshort',
  'oi',
  'oy',
  'ou',
  'au',
  'aw',
  'ar',
  'or',
  'er',
  'ir',
  'ur',
  'air',
  'are',
  'ear',
  'eer',
  'ew',
  'ui',
]);

function cleanPhonemeKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * Generates sound-button metadata for blending & printable phonics worksheets:
 * - Single-letter phonemes => 'dot' (circle under letter)
 * - Digraphs, trigraphs, vowel teams, R-controlled teams => 'bar' (continuous line/arc under team)
 * - Split digraphs (Silent E, e.g. a_e, i_e) => 'split' (bridge arc)
 */
export function buildSoundButtons(
  segments: string[],
  pattern?: string
): SoundButton[] {
  const isSplitPattern = Boolean(pattern && /^[aeiou]_e$/i.test(pattern.trim()));
  if (isSplitPattern && pattern) {
    const vowel = pattern.trim()[0].toLowerCase();
    return [
      {
        id: `sb-split-${vowel}-e`,
        grapheme: pattern.trim(),
        phonemeKey: `${vowel}e`,
        label: `/${vowel}_e/`,
        kind: 'split',
        isDigraphOrTeam: true,
      },
    ];
  }

  return segments.map((seg, idx) => {
    const key = cleanPhonemeKey(seg);
    const catalogEntry = resolvePhonemeCatalogEntry(key);
    const displayGrapheme = seg === 'thvoiced' ? 'th' : seg === 'ooshort' ? 'oo' : seg;
    const isTeam =
      KNOWN_DIGRAPHS_AND_TEAMS.has(key) || displayGrapheme.replace(/[^a-z]/gi, '').length >= 2;

    return {
      id: `sb-${idx}-${key || idx}`,
      grapheme: displayGrapheme,
      phonemeKey: key || displayGrapheme.toLowerCase(),
      label: catalogEntry ? catalogEntry.ipaUK : `/${displayGrapheme.toLowerCase()}/`,
      kind: isTeam ? 'bar' : 'dot',
      isDigraphOrTeam: isTeam,
    };
  });
}

function inferStageForFlashcard(card: FlashcardItem): number {
  switch (card.category) {
    case 'letter':
      return 1;
    case 'silent-e':
      return 6;
    case 'blend':
      return 7;
    case 'digraph':
      return 9;
    case 'trigraph':
      return 10;
    case 'vowel-team':
      return 13;
    case 'diphthong':
      return 14;
    case 'r-controlled':
      return 15;
    case 'word':
    default:
      return 3;
  }
}

export function getUnifiedCurriculumStages(): UnifiedCurriculumStage[] {
  const phase1: UnifiedCurriculumStage[] = STAGE_SUMMARIES.map((s) => ({
    stage: s.stage,
    phase: 1,
    title: s.title,
    shortTitle: s.title.replace(/^Stage \d+:\s*/, ''),
    subtitle: s.subtitle,
    description: s.description,
    objective: s.description,
    teacherExplanation: s.description,
    urduGuide: STAGE_URDU_GUIDES[s.stage],
  }));

  const phase2: UnifiedCurriculumStage[] = Object.values(PHASE2_STAGE_META)
    .sort((a, b) => a.stage - b.stage)
    .map((m) => ({
      stage: m.stage,
      phase: 2,
      title: m.title,
      shortTitle: m.shortTitle,
      subtitle: m.objective,
      description: m.teacherExplanation,
      objective: m.objective,
      teacherExplanation: m.teacherExplanation,
      multiSoundNote: m.multiSoundNote,
      urduGuide: STAGE_URDU_GUIDES[m.stage],
    }));

  return [...phase1, ...phase2];
}

export function getStageByNumber(stage: number): UnifiedCurriculumStage | undefined {
  return getUnifiedCurriculumStages().find((s) => s.stage === stage);
}

export function getStageMultilingualGuide(
  stage: number,
  locale: SupportLocale
): { titleUr: string; noteUr: string } | null {
  if (locale !== 'ur') return null;
  return STAGE_URDU_GUIDES[stage] ?? null;
}

export function getLetterFlashcards(
  mode: 'student' | 'teacher' = 'student'
): UnifiedFlashcard[] {
  return SOUND_LIBRARY_ITEMS.map((item: LetterLesson) => {
    const baseCard: FlashcardItem = {
      id: item.id,
      category: 'letter',
      categoryLabel: item.isStage1Starter
        ? 'Stage 1 Letter'
        : item.category === 'vowel'
        ? 'Short Vowel'
        : 'Consonant',
      pattern: `${item.uppercase} ${item.lowercase}`,
      phoneme: item.phoneme,
      phonemeKey: item.phonemeKey,
      exampleWord: item.exampleWord,
      illustrationKey: item.illustrationKey,
      moreWords: item.practiceWords,
      blendParts: [item.phonemeKey],
      note: mode === 'teacher' ? item.teacherExplanation : item.mouthTip,
    };
    return {
      ...baseCard,
      soundButtons: buildSoundButtons([item.phonemeKey], item.lowercase),
      stageHint: 1,
      catalogEntry: resolvePhonemeCatalogEntry(item.phonemeKey),
    };
  });
}

export function getUnifiedFlashcards(
  mode: 'student' | 'teacher' = 'student'
): UnifiedFlashcard[] {
  const letters = getLetterFlashcards(mode);
  const phase2: UnifiedFlashcard[] = PHASE2_FLASHCARDS.map((card) => {
    const parts = card.blendParts && card.blendParts.length > 0 ? card.blendParts : [card.phonemeKey];
    return {
      ...card,
      soundButtons: buildSoundButtons(parts, card.pattern),
      stageHint: inferStageForFlashcard(card),
      catalogEntry: resolvePhonemeCatalogEntry(card.phonemeKey),
    };
  });
  return [...letters, ...phase2];
}

export function getUnifiedLibraryPassages(): UnifiedReadingPassage[] {
  const existingIds = new Set(READING_LIBRARY_PASSAGES.map((p) => p.id));
  const libraryItems: UnifiedReadingPassage[] = READING_LIBRARY_PASSAGES.map((p) => ({
    ...p,
    source: 'phase2-library',
  }));

  const fallbackStories: UnifiedReadingPassage[] = READING_STORIES.filter(
    (s) => !existingIds.has(s.id)
  ).map((s) => ({
    id: s.id,
    title: s.title,
    level: 'beginner',
    levelLabel: 'Beginner',
    stagesCovered: s.stageTag,
    illustrationKey: s.illustrationKey,
    keyWords: Array.from(
      new Set(
        s.sentences.flatMap((sen) =>
          sen.words.map((w) => w.replace(/[^a-zA-Z]/g, '')).filter((w) => w.length >= 3)
        )
      )
    ).slice(0, 6),
    sentences: s.sentences,
    questions: [],
    source: 'starter-story',
  }));

  return [...libraryItems, ...fallbackStories];
}

export function getPhonemeEntryByKey(key: string): Phoneme44Entry | undefined {
  return resolvePhonemeCatalogEntry(key);
}

export function getWordBankByStage(stage: number): Array<{ word: string; clue: string; segments?: string[] }> {
  if (stage <= 1) {
    return STAGE1_LETTERS.flatMap((l) =>
      l.practiceWords.map((w) => ({ word: w, clue: `${l.uppercase}${l.lowercase} (${l.phoneme})` }))
    );
  }
  if (stage <= 4) {
    return CVC_WORDS.map((w) => ({ word: w.word, clue: w.phonemeLabels.join(' · '), segments: w.phonemes }));
  }
  if (stage === 5) {
    return SHORT_VOWELS.flatMap((v) =>
      v.examples.map((ex) => ({ word: ex.word, clue: `Short ${v.vowel} (${v.phoneme})`, segments: ex.phonemeLabels }))
    );
  }
  if (stage === 6) {
    return SILENT_E_PAIRS.map((p) => ({
      word: `${p.shortWord} → ${p.longWord}`,
      clue: `Silent E (${p.longVowelSound})`,
      segments: p.longPhonemes,
    }));
  }
  if (stage === 7) {
    return BEGINNING_BLENDS.map((b) => ({ word: b.exampleWord, clue: `Blend ${b.pattern}: ${b.moreWords.join(', ')}`, segments: b.segments }));
  }
  if (stage === 8) {
    return ENDING_BLENDS.map((b) => ({ word: b.exampleWord, clue: `Ending ${b.pattern}: ${b.moreWords.join(', ')}`, segments: b.segments }));
  }
  if (stage === 9) {
    return CONSONANT_DIGRAPHS.map((d) => ({ word: d.exampleWord, clue: `${d.pattern} (${d.phoneme})`, segments: d.segments }));
  }
  if (stage === 10) {
    return TRIGRAPHS.map((t) => ({ word: t.exampleWord, clue: `${t.pattern} (${t.phoneme})`, segments: t.segments }));
  }
  if (stage === 11) {
    return CLOSED_SYLLABLES.map((s) => ({ word: s.word, clue: s.syllables.join(' · ') }));
  }
  if (stage === 12) {
    return OPEN_SYLLABLES.map((s) => ({ word: s.word, clue: s.syllables.join(' · ') }));
  }
  if (stage === 13) {
    return VOWEL_TEAMS.map((v) => ({ word: v.exampleWord, clue: `${v.pattern} (${v.phoneme})`, segments: v.segments }));
  }
  if (stage === 14) {
    return DIPHTHONGS.map((d) => ({ word: d.exampleWord, clue: `${d.pattern} (${d.phoneme})`, segments: d.segments }));
  }
  if (stage === 15) {
    return R_CONTROLLED.map((r) => ({ word: r.exampleWord, clue: `${r.pattern} (${r.phoneme})`, segments: r.segments }));
  }
  if (stage === 16) {
    return SYLLABLE_DIVISION_WORDS.map((s) => ({ word: s.word, clue: `${s.syllables.join(' | ')} (${s.typeLabel})` }));
  }
  if (stage === 17) {
    return PREFIX_EXAMPLES.map((p) => ({ word: p.combinedWord, clue: `${p.affix} + ${p.baseWord}` }));
  }
  if (stage === 18) {
    return SUFFIX_EXAMPLES.map((s) => ({ word: s.combinedWord, clue: `${s.baseWord} + ${s.affix}` }));
  }
  if (stage === 19) {
    return [
      ...CONTRACTIONS.map((c) => ({ word: c.contraction, clue: c.words.join(' ') })),
      ...HIGH_FREQ_WORDS.map((h) => ({ word: h.word, clue: `Tricky: ${h.trickyPart}` })),
    ];
  }
  return getUnifiedLibraryPassages().flatMap((p) =>
    p.keyWords.map((w) => ({ word: w, clue: p.title }))
  );
}

export function getCatalogSummary(accent: EnglishAccent = 'en-GB'): {
  stagesCount: number;
  lettersCount: number;
  flashcardsCount: number;
  passagesCount: number;
  phonemes44Count: number;
  audioSlotsCount: number;
  accent: EnglishAccent;
} {
  return {
    stagesCount: getUnifiedCurriculumStages().length,
    lettersCount: SOUND_LIBRARY_ITEMS.length,
    flashcardsCount: SOUND_LIBRARY_ITEMS.length + PHASE2_FLASHCARDS.length,
    passagesCount: getUnifiedLibraryPassages().length,
    phonemes44Count: PHONEMES_44_CATALOG.length,
    audioSlotsCount: CORE_AUDIO_ASSET_SLOTS.length,
    accent,
  };
}

export {
  BILINGUAL_CONCEPT_CARDS,
  CORE_AUDIO_ASSET_SLOTS,
  PHONEMES_44_CATALOG,
  STAGE_URDU_GUIDES,
  TEACHER_UI_BILINGUAL,
};
