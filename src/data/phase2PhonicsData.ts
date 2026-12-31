export interface PatternItem {
  id: string;
  pattern: string;
  phoneme: string;
  phonemeKey: string;
  exampleWord: string;
  illustrationKey: string;
  moreWords: string[];
  multiPronunciationNote?: string;
  teacherTip: string;
  segments?: string[];
}

export interface SilentEPair {
  id: string;
  shortWord: string;
  longWord: string;
  shortPhonemes: string[];
  longPhonemes: string[];
  shortVowel: string;
  longVowelSound: string;
  illustrationKey: string;
  sentence: string;
}

export interface SyllableWord {
  id: string;
  word: string;
  syllables: string[];
  typeLabel: string;
  illustrationKey: string;
  ruleNote: string;
}

export interface AffixExample {
  id: string;
  affix: string;
  kind: 'prefix' | 'suffix';
  meaning: string;
  baseWord: string;
  combinedWord: string;
  sentence: string;
  multiPronunciationNote?: string;
}

export interface ContractionItem {
  id: string;
  words: [string, string];
  contraction: string;
  droppedLetters: string;
  sentence: string;
}

export interface HighFreqWord {
  id: string;
  word: string;
  decodablePart: string;
  trickyPart: string;
  tip: string;
  sentence: string;
}

export interface StageAssessmentQuestion {
  id: string;
  prompt: string;
  audioWord?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface StageMeta {
  stage: number;
  title: string;
  shortTitle: string;
  objective: string;
  teacherExplanation: string;
  multiSoundNote?: string;
  assessment: StageAssessmentQuestion[];
}

export interface ReadingLibraryPassage {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  levelLabel: string;
  stagesCovered: string;
  illustrationKey: string;
  keyWords: string[];
  sentences: Array<{
    id: string;
    text: string;
    words: string[];
  }>;
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    answerIndex: number;
  }>;
}

export interface FlashcardItem {
  id: string;
  category:
    | 'letter'
    | 'blend'
    | 'digraph'
    | 'trigraph'
    | 'vowel-team'
    | 'diphthong'
    | 'r-controlled'
    | 'silent-e'
    | 'word';
  categoryLabel: string;
  pattern: string;
  phoneme: string;
  phonemeKey: string;
  exampleWord: string;
  illustrationKey: string;
  moreWords: string[];
  blendParts?: string[];
  note?: string;
}

export const PHASE2_STAGE_META: Record<number, StageMeta> = {
  6: {
    stage: 6,
    title: 'Stage 6: Silent E (Vowel-Consonant-E)',
    shortTitle: 'Silent E',
    objective: 'Read and spell VCe words where a silent final e changes a short vowel into a long vowel.',
    teacherExplanation:
      'Show students that the final e stays quiet, yet reaches over one consonant to make the first vowel say its own letter name.',
    multiSoundNote: 'Note: u_e can say /yoo/ as in CUBE or /oo/ as in TUBE.',
    assessment: [
      {
        id: 'a6-1',
        prompt: 'Which word has a long I sound because of Silent E?',
        audioWord: 'Kite',
        options: ['KIT', 'KITE', 'CAT'],
        answerIndex: 1,
        explanation: 'Silent E at the end of KITE makes the I say its long name /ī/.',
      },
      {
        id: 'a6-2',
        prompt: 'Add Silent E to HOP. What word do you get?',
        options: ['HOP', 'HOPE', 'HEAP'],
        answerIndex: 1,
        explanation: 'HOP becomes HOPE when Silent E makes the O long.',
      },
    ],
  },
  7: {
    stage: 7,
    title: 'Stage 7: Beginning Blends',
    shortTitle: 'Beginning Blends',
    objective: 'Blend two starting consonants smoothly while still hearing both individual consonant sounds.',
    teacherExplanation:
      'Remind pupils that in a blend like bl or cr, both letters keep their own sound—slide them quickly together without inserting "uh" between them.',
    assessment: [
      {
        id: 'a7-1',
        prompt: 'Which word starts with the beginning blend fr?',
        audioWord: 'Frog',
        options: ['FROG', 'FLAG', 'FOG'],
        answerIndex: 0,
        explanation: 'FROG starts with /f/ + /r/ blended smoothly as fr.',
      },
      {
        id: 'a7-2',
        prompt: 'Tap the beginning blend in the word CLAP.',
        options: ['pl', 'cl', 'cr'],
        answerIndex: 1,
        explanation: 'CLAP begins with the blend cl (/k/ + /l/).',
      },
    ],
  },
  8: {
    stage: 8,
    title: 'Stage 8: Ending Blends',
    shortTitle: 'Ending Blends',
    objective: 'Hear and read two consonant sounds blended smoothly at the end of words.',
    teacherExplanation:
      'Have students tap both ending sounds cleanly (-ft, -ld, -lp, -mp, -nd, -nk, -nt, -sk, -sp, -st) so final consonants are never dropped.',
    multiSoundNote: 'Note: In -nk (sink), the n shifts slightly toward /ŋ/ before /k/.',
    assessment: [
      {
        id: 'a8-1',
        prompt: 'Which ending blend finishes the word LAMP?',
        audioWord: 'Lamp',
        options: ['-mp', '-nd', '-st'],
        answerIndex: 0,
        explanation: 'LAMP ends with /m/ + /p/ (-mp).',
      },
      {
        id: 'a8-2',
        prompt: 'Select the word with the ending blend -nd.',
        options: ['NEST', 'HAND', 'DESK'],
        answerIndex: 1,
        explanation: 'HAND ends with /n/ + /d/ (-nd).',
      },
    ],
  },
  9: {
    stage: 9,
    title: 'Stage 9: Consonant Digraphs',
    shortTitle: 'Digraphs',
    objective: 'Recognize when two consonants team up to make ONE brand-new sound (sh, ch, th, wh, ph, ck, ng).',
    teacherExplanation:
      'Contrast blends (two sounds) with digraphs (two letters making ONE single sound). Highlight the pair in colour.',
    multiSoundNote:
      'Multiple sounds: th can be unvoiced /θ/ (thin) or voiced /ð/ (this). ch is usually /tʃ/ (chip), and rarely /k/ (school).',
    assessment: [
      {
        id: 'a9-1',
        prompt: 'Which digraph makes the quiet /sh/ sound in SHIP?',
        audioWord: 'Ship',
        options: ['ch', 'sh', 'th'],
        answerIndex: 1,
        explanation: 'S and H team up as sh to make one /ʃ/ sound in SHIP.',
      },
      {
        id: 'a9-2',
        prompt: 'Which digraph makes the /f/ sound in PHONE?',
        options: ['wh', 'ph', 'ck'],
        answerIndex: 1,
        explanation: 'PH teams up to make the /f/ sound in PHONE.',
      },
    ],
  },
  10: {
    stage: 10,
    title: 'Stage 10: Trigraphs',
    shortTitle: 'Trigraphs',
    objective: 'Decode three-letter spelling patterns (tch, dge, igh) that stand for one sound.',
    teacherExplanation:
      'Explain that three letters can work as one team: tch (/ch/) and dge (/j/) follow a single short vowel, while igh says long /ī/.',
    assessment: [
      {
        id: 'a10-1',
        prompt: 'Which trigraph makes the long /ī/ sound in LIGHT?',
        audioWord: 'Light',
        options: ['tch', 'dge', 'igh'],
        answerIndex: 2,
        explanation: 'IGH works as a 3-letter team saying long /ī/ in LIGHT.',
      },
      {
        id: 'a10-2',
        prompt: 'Pick the word with the trigraph -dge.',
        options: ['BRIDGE', 'CATCH', 'NIGHT'],
        answerIndex: 0,
        explanation: 'BRIDGE ends with the trigraph -dge making the /j/ sound.',
      },
    ],
  },
  11: {
    stage: 11,
    title: 'Stage 11: Closed Syllables',
    shortTitle: 'Closed Syllables',
    objective: 'Identify closed syllables where a consonant "closes the door" after one vowel, keeping it short.',
    teacherExplanation:
      'Use a door metaphor: when a consonant stands right after a vowel (cat, nap, rab-bit), the vowel stays short.',
    assessment: [
      {
        id: 'a11-1',
        prompt: 'Why is the vowel short in NAP?',
        options: ['A consonant p closes the syllable', 'It ends with a vowel', 'It has Silent E'],
        answerIndex: 0,
        explanation: 'The letter p closes the syllable after a, so a stays short /æ/.',
      },
      {
        id: 'a11-2',
        prompt: 'How many closed syllables are in RABBIT (rab-bit)?',
        options: ['1', '2', '3'],
        answerIndex: 1,
        explanation: 'Both rab and bit end with consonants, making 2 closed syllables.',
      },
    ],
  },
  12: {
    stage: 12,
    title: 'Stage 12: Open Syllables',
    shortTitle: 'Open Syllables',
    objective: 'Read open syllables that end in a single vowel saying its long letter name.',
    teacherExplanation:
      'When no consonant closes the door behind the vowel (he, me, go, hi, ba-by), the vowel stands free and says its long name!',
    multiSoundNote: 'Note: In open syllables at the end of 2-syllable words like baby, final y says long /ē/.',
    assessment: [
      {
        id: 'a12-1',
        prompt: 'Which word is an open syllable with a long vowel?',
        audioWord: 'Go',
        options: ['GOT', 'GO', 'DOG'],
        answerIndex: 1,
        explanation: 'GO ends in an open vowel o, so o says its long name /ō/.',
      },
      {
        id: 'a12-2',
        prompt: 'What is the open first syllable of BABY?',
        options: ['bab', 'ba', 'byb'],
        answerIndex: 1,
        explanation: 'The first syllable ba ends on the vowel a, saying long /ā/.',
      },
    ],
  },
  13: {
    stage: 13,
    title: 'Stage 13: Vowel Teams',
    shortTitle: 'Vowel Teams',
    objective: 'Read common vowel teams (ai, ay, ee, ea, oa, oe, ie, ue, oo) and recognize teams with two sounds.',
    teacherExplanation:
      'Highlight vowel teams in warm yellow/teal. Teach that many teams make one long vowel sound, while ea, ie, and oo can have more than one pronunciation.',
    multiSoundNote:
      'Multiple sounds: ea says long /ē/ (leaf) or short /ɛ/ (bread); oo says long /uː/ (moon) or short /ʊ/ (book); ie says /ī/ (pie) or /ē/ (chief).',
    assessment: [
      {
        id: 'a13-1',
        prompt: 'Which vowel team spells the long /ā/ sound in RAIN?',
        audioWord: 'Rain',
        options: ['ee', 'ai', 'oa'],
        answerIndex: 1,
        explanation: 'AI makes the long /ā/ sound in the middle of RAIN.',
      },
      {
        id: 'a13-2',
        prompt: 'In which word does OO make the short /ʊ/ sound?',
        options: ['MOON', 'BOOK', 'SPOON'],
        answerIndex: 1,
        explanation: 'BOOK uses the short /ʊ/ sound of oo, whereas MOON uses long /uː/.',
      },
    ],
  },
  14: {
    stage: 14,
    title: 'Stage 14: Diphthongs',
    shortTitle: 'Diphthongs',
    objective: 'Hear and read gliding vowel pairs (oi, oy, ou, ow) where your mouth shifts smoothly between two vowel positions.',
    teacherExplanation:
      'Have pupils watch their mouth move as they glide /oi/ (coin, boy) and /ow/ (cloud, cow). Point out ow also spells long /ō/ in snow.',
    multiSoundNote: 'Multiple sounds: ow says /aʊ/ in cow and /oʊ/ in snow; ou says /aʊ/ in cloud and /uː/ in soup.',
    assessment: [
      {
        id: 'a14-1',
        prompt: 'Which word has the gliding /oi/ sound spelled oy?',
        audioWord: 'Boy',
        options: ['COIN', 'BOY', 'BOAT'],
        answerIndex: 1,
        explanation: 'BOY spells the /oi/ diphthong with oy at the end.',
      },
      {
        id: 'a14-2',
        prompt: 'In which word does OW sound like /aʊ/ (ouch!)?',
        options: ['SNOW', 'COW', 'GLOW'],
        answerIndex: 1,
        explanation: 'COW uses /aʊ/, while SNOW and GLOW use long /ō/.',
      },
    ],
  },
  15: {
    stage: 15,
    title: 'Stage 15: R-Controlled Vowels',
    shortTitle: 'R-Controlled',
    objective: 'Decode "Bossy R" syllables (ar, or, er, ir, ur) where r changes the vowel sound.',
    teacherExplanation:
      'When r follows a vowel, r takes charge and blends with it: ar (car), or (fork), and er/ir/ur all share the /ɜːr/ sound.',
    multiSoundNote: 'Shared sound: er (fern), ir (bird), and ur (surf) usually make the exact same /ɜːr/ sound.',
    assessment: [
      {
        id: 'a15-1',
        prompt: 'Which r-controlled pattern is in FORK?',
        audioWord: 'Fork',
        options: ['ar', 'or', 'ur'],
        answerIndex: 1,
        explanation: 'FORK uses or (/ɔːr/).',
      },
      {
        id: 'a15-2',
        prompt: 'Which three patterns share the same /ɜːr/ sound?',
        options: ['ar, or, er', 'er, ir, ur', 'ai, ay, ar'],
        answerIndex: 1,
        explanation: 'ER (fern), IR (bird), and UR (surf) share the /ɜːr/ sound.',
      },
    ],
  },
  16: {
    stage: 16,
    title: 'Stage 16: Syllable Division',
    shortTitle: 'Syllable Division',
    objective: 'Split two-syllable words between consonants (VC/CV) to decode big words smoothly.',
    teacherExplanation:
      'Teach the VC/CV rule: spot two vowels, check the two consonants between them, and split right down the middle (sun|set, rab|bit, nap|kin, pic|nic).',
    assessment: [
      {
        id: 'a16-1',
        prompt: 'Where do you split SUNSET into two syllables?',
        audioWord: 'Sunset',
        options: ['su | nset', 'sun | set', 'suns | et'],
        answerIndex: 1,
        explanation: 'Divide between the two middle consonants n and s: sun | set.',
      },
      {
        id: 'a16-2',
        prompt: 'How do you divide PICNIC?',
        options: ['pi | cnic', 'pic | nic', 'picn | ic'],
        answerIndex: 1,
        explanation: 'Divide between c and n: pic | nic.',
      },
    ],
  },
  17: {
    stage: 17,
    title: 'Stage 17: Prefixes',
    shortTitle: 'Prefixes',
    objective: 'Read and understand common prefixes (un-, re-, dis-, pre-, mis-) added to the front of base words.',
    teacherExplanation:
      'Show a prefix snapping onto the front of a familiar base word to shift its meaning (un = not, re = again, pre = before, mis = wrong).',
    assessment: [
      {
        id: 'a17-1',
        prompt: 'What does REPLAY mean?',
        audioWord: 'Replay',
        options: ['Play again', 'Never play', 'Play before'],
        answerIndex: 0,
        explanation: 'The prefix re- means "again", so replay means play again.',
      },
      {
        id: 'a17-2',
        prompt: 'Which prefix makes HAPPY mean "not happy"?',
        options: ['pre-', 'un-', 're-'],
        answerIndex: 1,
        explanation: 'Adding un- makes unhappy ("not happy").',
      },
    ],
  },
  18: {
    stage: 18,
    title: 'Stage 18: Suffixes',
    shortTitle: 'Suffixes',
    objective: 'Attach word endings (-s, -es, -ed, -ing, -er, -est, -ful, -less, -ly) and hear how -ed and -s can change sound.',
    teacherExplanation:
      'Demonstrate snapping suffixes onto base words. Clearly teach that -ed can say /t/ (jumped), /d/ (played), or /ɪd/ (wanted)!',
    multiSoundNote:
      'Multiple sounds: -ed says /t/ in jumped, /d/ in played, and /ɪd/ in wanted. -s says /s/ in cats and /z/ in dogs.',
    assessment: [
      {
        id: 'a18-1',
        prompt: 'What does HELPFUL mean?',
        audioWord: 'Helpful',
        options: ['Full of help', 'Without help', 'Help again'],
        answerIndex: 0,
        explanation: 'The suffix -ful means "full of", so helpful means full of help.',
      },
      {
        id: 'a18-2',
        prompt: 'In which word does -ed add an extra syllable /ɪd/?',
        options: ['JUMPED', 'PLAYED', 'WANTED'],
        answerIndex: 2,
        explanation: 'WANTED ends with t, so -ed says /ɪd/ (want-ed).',
      },
    ],
  },
  19: {
    stage: 19,
    title: 'Stage 19: Contractions & High-Frequency Words',
    shortTitle: 'Contractions & Sight',
    objective: 'Read contractions with apostrophes and master essential high-frequency words with tricky parts.',
    teacherExplanation:
      'Show two words joining with an apostrophe taking the place of dropped letters. For high-frequency words (said, was, come, some, one, two), mark which letters are regular and which part to remember by heart.',
    assessment: [
      {
        id: 'a19-1',
        prompt: 'Which two words make the contraction WE\'RE?',
        audioWord: "We're",
        options: ['we will', 'we are', 'we were'],
        answerIndex: 1,
        explanation: 'WE\'RE joins "we" + "are" and replaces the a with an apostrophe.',
      },
      {
        id: 'a19-2',
        prompt: 'Pick the tricky high-frequency word pronounced /sed/.',
        options: ['SAID', 'SOME', 'ONE'],
        answerIndex: 0,
        explanation: 'In SAID, s and d are regular, while ai surprises us by saying short /e/.',
      },
    ],
  },
  20: {
    stage: 20,
    title: 'Stage 20: Sentences, Reading and Fluency',
    shortTitle: 'Fluency & Reading',
    objective: 'Read connected decodable passages smoothly with phrasing, expression, and clear comprehension.',
    teacherExplanation:
      'Guide students to scoop words into natural phrases rather than reading word-by-word, then check meaning with quick comprehension questions.',
    assessment: [
      {
        id: 'a20-1',
        prompt: 'What helps you read a sentence smoothly with fluency?',
        options: ['Reading in natural phrases with expression', 'Skipping every vowel', 'Guessing from the last letter'],
        answerIndex: 0,
        explanation: 'Grouping words into meaningful phrases builds accuracy and smooth fluency.',
      },
    ],
  },
};

export const SILENT_E_PAIRS: SilentEPair[] = [
  {
    id: 'se-kit-kite',
    shortWord: 'KIT',
    longWord: 'KITE',
    shortPhonemes: ['k', 'i', 't'],
    longPhonemes: ['k', 'ie', 't'],
    shortVowel: '/ɪ/',
    longVowelSound: '/ī/',
    illustrationKey: 'kite',
    sentence: 'Pack the kit and fly the bright kite.',
  },
  {
    id: 'se-hop-hope',
    shortWord: 'HOP',
    longWord: 'HOPE',
    shortPhonemes: ['h', 'o', 'p'],
    longPhonemes: ['h', 'oe', 'p'],
    shortVowel: '/ɒ/',
    longVowelSound: '/ō/',
    illustrationKey: 'rabbit',
    sentence: 'We hope the little rabbit will hop over.',
  },
  {
    id: 'se-cap-cape',
    shortWord: 'CAP',
    longWord: 'CAPE',
    shortPhonemes: ['c', 'a', 'p'],
    longPhonemes: ['c', 'ae', 'p'],
    shortVowel: '/æ/',
    longVowelSound: '/ā/',
    illustrationKey: 'cape',
    sentence: 'She wears a red cap and a blue cape.',
  },
  {
    id: 'se-pin-pine',
    shortWord: 'PIN',
    longWord: 'PINE',
    shortPhonemes: ['p', 'i', 'n'],
    longPhonemes: ['p', 'ie', 'n'],
    shortVowel: '/ɪ/',
    longVowelSound: '/ī/',
    illustrationKey: 'pine',
    sentence: 'Find the pin under the tall pine tree.',
  },
  {
    id: 'se-tub-tube',
    shortWord: 'TUB',
    longWord: 'TUBE',
    shortPhonemes: ['t', 'u', 'b'],
    longPhonemes: ['t', 'ue', 'b'],
    shortVowel: '/ʌ/',
    longVowelSound: '/uː/',
    illustrationKey: 'tube',
    sentence: 'Wash the paint tube in the tub.',
  },
  {
    id: 'se-mad-made',
    shortWord: 'MAD',
    longWord: 'MADE',
    shortPhonemes: ['m', 'a', 'd'],
    longPhonemes: ['m', 'ae', 'd'],
    shortVowel: '/æ/',
    longVowelSound: '/ā/',
    illustrationKey: 'cake',
    sentence: 'Do not be mad, I made you a snack!',
  },
];

export const BEGINNING_BLENDS: PatternItem[] = [
  { id: 'bl-bl', pattern: 'bl', phoneme: '/b/+/l/', phonemeKey: 'bl', exampleWord: 'Black', illustrationKey: 'black', moreWords: ['blue', 'block', 'blink'], teacherTip: 'Slide /b/ quickly into /l/ without a pause.', segments: ['bl', 'a', 'ck'] },
  { id: 'bl-cl', pattern: 'cl', phoneme: '/k/+/l/', phonemeKey: 'cl', exampleWord: 'Clap', illustrationKey: 'clap', moreWords: ['clock', 'cloud', 'clip'], teacherTip: 'Crisp /k/ glides right into tongue-up /l/.', segments: ['cl', 'a', 'p'] },
  { id: 'bl-fl', pattern: 'fl', phoneme: '/f/+/l/', phonemeKey: 'fl', exampleWord: 'Flag', illustrationKey: 'flag', moreWords: ['flip', 'flat', 'float'], teacherTip: 'Continuous /f/ flows smoothly into /l/.', segments: ['fl', 'a', 'g'] },
  { id: 'bl-gl', pattern: 'gl', phoneme: '/g/+/l/', phonemeKey: 'gl', exampleWord: 'Glad', illustrationKey: 'smile', moreWords: ['glow', 'glass', 'glue'], teacherTip: 'Quick /g/ moves straight to /l/.', segments: ['gl', 'a', 'd'] },
  { id: 'bl-pl', pattern: 'pl', phoneme: '/p/+/l/', phonemeKey: 'pl', exampleWord: 'Plan', illustrationKey: 'map', moreWords: ['play', 'plum', 'plug'], teacherTip: 'Light puff /p/ joins /l/ smoothly.', segments: ['pl', 'a', 'n'] },
  { id: 'bl-sl', pattern: 'sl', phoneme: '/s/+/l/', phonemeKey: 'sl', exampleWord: 'Sled', illustrationKey: 'sled', moreWords: ['slip', 'slow', 'sleep'], teacherTip: 'Slide snake /s/ straight into /l/.', segments: ['sl', 'e', 'd'] },
  { id: 'bl-br', pattern: 'br', phoneme: '/b/+/r/', phonemeKey: 'br', exampleWord: 'Brick', illustrationKey: 'brick', moreWords: ['brown', 'brush', 'bread'], teacherTip: 'Keep /b/ crisp before curling tongue for /r/.', segments: ['br', 'i', 'ck'] },
  { id: 'bl-cr', pattern: 'cr', phoneme: '/k/+/r/', phonemeKey: 'cr', exampleWord: 'Crab', illustrationKey: 'crab', moreWords: ['cry', 'crown', 'crop'], teacherTip: 'Snap /k/ smoothly into /r/.', segments: ['cr', 'a', 'b'] },
  { id: 'bl-dr', pattern: 'dr', phoneme: '/d/+/r/', phonemeKey: 'dr', exampleWord: 'Drum', illustrationKey: 'drum', moreWords: ['drop', 'draw', 'dress'], teacherTip: 'Watch out: keep /d/ clear so dr does not sound like "jr".', segments: ['dr', 'u', 'm'] },
  { id: 'bl-fr', pattern: 'fr', phoneme: '/f/+/r/', phonemeKey: 'fr', exampleWord: 'Frog', illustrationKey: 'frog', moreWords: ['free', 'fresh', 'fruit'], teacherTip: 'Blow /f/ right into /r/.', segments: ['fr', 'o', 'g'] },
  { id: 'bl-gr', pattern: 'gr', phoneme: '/g/+/r/', phonemeKey: 'gr', exampleWord: 'Grin', illustrationKey: 'smile', moreWords: ['green', 'grow', 'grape'], teacherTip: 'Join /g/ + /r/ quickly.', segments: ['gr', 'i', 'n'] },
  { id: 'bl-pr', pattern: 'pr', phoneme: '/p/+/r/', phonemeKey: 'pr', exampleWord: 'Pram', illustrationKey: 'pram', moreWords: ['press', 'prize', 'print'], teacherTip: 'Pop /p/ softly into /r/.', segments: ['pr', 'a', 'm'] },
  { id: 'bl-tr', pattern: 'tr', phoneme: '/t/+/r/', phonemeKey: 'tr', exampleWord: 'Tree', illustrationKey: 'tree', moreWords: ['train', 'trip', 'truck'], teacherTip: 'Keep /t/ crisp so tr stays distinct from "ch".', segments: ['tr', 'ee'] },
];

export const ENDING_BLENDS: PatternItem[] = [
  { id: 'eb-ft', pattern: '-ft', phoneme: '/f/+/t/', phonemeKey: 'ft', exampleWord: 'Gift', illustrationKey: 'gift', moreWords: ['soft', 'lift', 'left'], teacherTip: 'Hear gentle /f/ followed by a crisp /t/.', segments: ['g', 'i', 'ft'] },
  { id: 'eb-ld', pattern: '-ld', phoneme: '/l/+/d/', phonemeKey: 'ld', exampleWord: 'Gold', illustrationKey: 'coin', moreWords: ['cold', 'held', 'fold'], teacherTip: 'Lift tongue for /l/ then tap /d/.', segments: ['g', 'oe', 'ld'] },
  { id: 'eb-lp', pattern: '-lp', phoneme: '/l/+/p/', phonemeKey: 'lp', exampleWord: 'Help', illustrationKey: 'help', moreWords: ['gulp', 'yelp', 'kelp'], teacherTip: 'Slide /l/ straight into a soft /p/ puff.', segments: ['h', 'e', 'lp'] },
  { id: 'eb-mp', pattern: '-mp', phoneme: '/m/+/p/', phonemeKey: 'mp', exampleWord: 'Lamp', illustrationKey: 'lamp', moreWords: ['jump', 'camp', 'bump'], teacherTip: 'Hum /m/ then pop /p/ on lips.', segments: ['l', 'a', 'mp'] },
  { id: 'eb-nd', pattern: '-nd', phoneme: '/n/+/d/', phonemeKey: 'nd', exampleWord: 'Hand', illustrationKey: 'hand', moreWords: ['sand', 'pond', 'wind'], teacherTip: 'Tap both /n/ and /d/ cleanly.', segments: ['h', 'a', 'nd'] },
  { id: 'eb-nk', pattern: '-nk', phoneme: '/ŋ/+/k/', phonemeKey: 'nk', exampleWord: 'Sink', illustrationKey: 'sink', moreWords: ['pink', 'bank', 'tank'], teacherTip: 'In -nk, n moves back slightly to sound like ng before /k/.', multiPronunciationNote: 'The n in -nk sounds nasal like /ŋ/ before /k/.', segments: ['s', 'i', 'nk'] },
  { id: 'eb-nt', pattern: '-nt', phoneme: '/n/+/t/', phonemeKey: 'nt', exampleWord: 'Tent', illustrationKey: 'tent', moreWords: ['ant', 'mint', 'plant'], teacherTip: 'Hum /n/ then finish cleanly with /t/.', segments: ['t', 'e', 'nt'] },
  { id: 'eb-sk', pattern: '-sk', phoneme: '/s/+/k/', phonemeKey: 'sk', exampleWord: 'Desk', illustrationKey: 'desk', moreWords: ['mask', 'ask', 'tusk'], teacherTip: 'Hiss /s/ then snap /k/.', segments: ['d', 'e', 'sk'] },
  { id: 'eb-sp', pattern: '-sp', phoneme: '/s/+/p/', phonemeKey: 'sp', exampleWord: 'Wasp', illustrationKey: 'bug', moreWords: ['clasp', 'gasp', 'crisp'], teacherTip: 'Hiss /s/ then pop /p/.', segments: ['w', 'a', 'sp'] },
  { id: 'eb-st', pattern: '-st', phoneme: '/s/+/t/', phonemeKey: 'st', exampleWord: 'Nest', illustrationKey: 'nest', moreWords: ['fast', 'best', 'list'], teacherTip: 'Make sure both /s/ and final /t/ are heard.', segments: ['n', 'e', 'st'] },
];

export const CONSONANT_DIGRAPHS: PatternItem[] = [
  { id: 'dg-sh', pattern: 'sh', phoneme: '/ʃ/', phonemeKey: 'sh', exampleWord: 'Ship', illustrationKey: 'ship', moreWords: ['shop', 'fish', 'shell'], teacherTip: 'Put a finger to your lips for quiet "shhh".', segments: ['sh', 'i', 'p'] },
  { id: 'dg-ch', pattern: 'ch', phoneme: '/tʃ/', phonemeKey: 'ch', exampleWord: 'Chip', illustrationKey: 'chip', moreWords: ['chat', 'chin', 'lunch'], teacherTip: 'Crisp train sound /ch/! Note: in rare words like school, ch says /k/.', multiPronunciationNote: 'Usually /tʃ/ (chip); occasionally /k/ (school) or /ʃ/ (chef).', segments: ['ch', 'i', 'p'] },
  { id: 'dg-th', pattern: 'th', phoneme: '/θ/ or /ð/', phonemeKey: 'th', exampleWord: 'Thin', illustrationKey: 'thumb', moreWords: ['think', 'bath', 'this', 'that'], teacherTip: 'Poke tongue tip gently between teeth. Teach both quiet /θ/ (thin) and buzzing /ð/ (this).', multiPronunciationNote: 'Two sounds: Unvoiced /θ/ (thin, bath) and Voiced /ð/ (this, that, them).', segments: ['th', 'i', 'n'] },
  { id: 'dg-wh', pattern: 'wh', phoneme: '/w/', phonemeKey: 'wh', exampleWord: 'Whale', illustrationKey: 'whale', moreWords: ['when', 'wheel', 'white'], teacherTip: 'Round lips cleanly like /w/ with a light breath.', multiPronunciationNote: 'Usually /w/ (whale); before o it says /h/ (who).', segments: ['wh', 'ae', 'l'] },
  { id: 'dg-ph', pattern: 'ph', phoneme: '/f/', phonemeKey: 'ph', exampleWord: 'Phone', illustrationKey: 'phone', moreWords: ['photo', 'graph', 'dolphin'], teacherTip: 'P and H team up to make the exact same /f/ sound as F!', segments: ['ph', 'oe', 'n'] },
  { id: 'dg-ck', pattern: 'ck', phoneme: '/k/', phonemeKey: 'ck', exampleWord: 'Duck', illustrationKey: 'duck', moreWords: ['sock', 'clock', 'back'], teacherTip: 'CK makes one crisp /k/ sound right after a short vowel.', segments: ['d', 'u', 'ck'] },
  { id: 'dg-ng', pattern: 'ng', phoneme: '/ŋ/', phonemeKey: 'ng', exampleWord: 'Ring', illustrationKey: 'ring', moreWords: ['sing', 'king', 'wing'], teacherTip: 'Lift the back of your tongue and hum /ŋ/ without popping a /g/.', segments: ['r', 'i', 'ng'] },
];

export const TRIGRAPHS: PatternItem[] = [
  { id: 'tr-tch', pattern: 'tch', phoneme: '/tʃ/', phonemeKey: 'tch', exampleWord: 'Catch', illustrationKey: 'ball', moreWords: ['match', 'watch', 'hatch'], teacherTip: 'Use tch for /ch/ right after a single short vowel.', segments: ['c', 'a', 'tch'] },
  { id: 'tr-dge', pattern: 'dge', phoneme: '/dʒ/', phonemeKey: 'dge', exampleWord: 'Bridge', illustrationKey: 'bridge', moreWords: ['badge', 'edge', 'fudge'], teacherTip: 'Use dge for the /j/ sound right after a single short vowel.', segments: ['b', 'r', 'i', 'dge'] },
  { id: 'tr-igh', pattern: 'igh', phoneme: '/aɪ/', phonemeKey: 'igh', exampleWord: 'Light', illustrationKey: 'light', moreWords: ['night', 'high', 'right'], teacherTip: 'Three letters I-G-H work together to say long /ī/, while g and h stay silent.', segments: ['l', 'igh', 't'] },
];

export const CLOSED_SYLLABLES: SyllableWord[] = [
  { id: 'cs-cat', word: 'cat', syllables: ['cat'], typeLabel: '1 Closed Syllable', illustrationKey: 'cat', ruleNote: 'Ends with consonant t, keeping a short (/æ/).' },
  { id: 'cs-nap', word: 'nap', syllables: ['nap'], typeLabel: '1 Closed Syllable', illustrationKey: 'bed', ruleNote: 'Ends with consonant p, keeping a short (/æ/).' },
  { id: 'cs-rabbit', word: 'rabbit', syllables: ['rab', 'bit'], typeLabel: '2 Closed Syllables', illustrationKey: 'rabbit', ruleNote: 'Both rab and bit end with consonants, so both vowels stay short.' },
  { id: 'cs-napkin', word: 'napkin', syllables: ['nap', 'kin'], typeLabel: '2 Closed Syllables', illustrationKey: 'napkin', ruleNote: 'nap and kin are both closed syllables.' },
  { id: 'cs-muffin', word: 'muffin', syllables: ['muf', 'fin'], typeLabel: '2 Closed Syllables', illustrationKey: 'cake', ruleNote: 'Double f splits into muf + fin (both short vowels).' },
];

export const OPEN_SYLLABLES: SyllableWord[] = [
  { id: 'os-he', word: 'he', syllables: ['he'], typeLabel: '1 Open Syllable', illustrationKey: 'smile', ruleNote: 'Ends in vowel e with no closing consonant -> long /ē/.' },
  { id: 'os-me', word: 'me', syllables: ['me'], typeLabel: '1 Open Syllable', illustrationKey: 'smile', ruleNote: 'Open e at the end says its long name /ē/.' },
  { id: 'os-go', word: 'go', syllables: ['go'], typeLabel: '1 Open Syllable', illustrationKey: 'car', ruleNote: 'Open o at the end says its long name /ō/.' },
  { id: 'os-hi', word: 'hi', syllables: ['hi'], typeLabel: '1 Open Syllable', illustrationKey: 'hand', ruleNote: 'Open i at the end says its long name /ī/.' },
  { id: 'os-baby', word: 'baby', syllables: ['ba', 'by'], typeLabel: '2 Open Syllables', illustrationKey: 'baby', ruleNote: 'ba says long /ā/, and final y says long /ē/.' },
  { id: 'os-robot', word: 'robot', syllables: ['ro', 'bot'], typeLabel: 'Open + Closed', illustrationKey: 'robot', ruleNote: 'ro is open (long /ō/); bot is closed (short /ɒ/).' },
  { id: 'os-tiger', word: 'tiger', syllables: ['ti', 'ger'], typeLabel: 'Open + R-Controlled', illustrationKey: 'tiger', ruleNote: 'ti is open (long /ī/); ger has Bossy R (/ɜːr/).' },
];

export const VOWEL_TEAMS: PatternItem[] = [
  { id: 'vt-ai', pattern: 'ai', phoneme: '/eɪ/ (long a)', phonemeKey: 'ai', exampleWord: 'Rain', illustrationKey: 'rain', moreWords: ['train', 'mail', 'sail'], teacherTip: 'AI spells long /ā/ in the middle of words.', segments: ['r', 'ai', 'n'] },
  { id: 'vt-ay', pattern: 'ay', phoneme: '/eɪ/ (long a)', phonemeKey: 'ay', exampleWord: 'Play', illustrationKey: 'ball', moreWords: ['day', 'stay', 'tray'], teacherTip: 'AY spells long /ā/ at the end of words.', segments: ['pl', 'ay'] },
  { id: 'vt-ee', pattern: 'ee', phoneme: '/iː/ (long e)', phonemeKey: 'ee', exampleWord: 'Tree', illustrationKey: 'tree', moreWords: ['bee', 'seed', 'green'], teacherTip: 'EE reliably says long /ē/.', segments: ['tr', 'ee'] },
  { id: 'vt-ea', pattern: 'ea', phoneme: '/iː/ or /ɛ/', phonemeKey: 'ea', exampleWord: 'Leaf', illustrationKey: 'leaf', moreWords: ['read', 'team', 'bread', 'head'], teacherTip: 'EA usually says long /ē/ (leaf), and sometimes short /ɛ/ (bread).', multiPronunciationNote: 'Two common sounds: long /ē/ (leaf, read) and short /ɛ/ (bread, head).', segments: ['l', 'ea', 'f'] },
  { id: 'vt-oa', pattern: 'oa', phoneme: '/oʊ/ (long o)', phonemeKey: 'oa', exampleWord: 'Boat', illustrationKey: 'boat', moreWords: ['coat', 'goat', 'road'], teacherTip: 'OA spells long /ō/ in the middle of syllables.', segments: ['b', 'oa', 't'] },
  { id: 'vt-oe', pattern: 'oe', phoneme: '/oʊ/ (long o)', phonemeKey: 'oe', exampleWord: 'Toe', illustrationKey: 'shoe', moreWords: ['hoe', 'doe', 'goes'], teacherTip: 'OE spells long /ō/ at the end of short words.', segments: ['t', 'oe'] },
  { id: 'vt-ie', pattern: 'ie', phoneme: '/aɪ/ or /iː/', phonemeKey: 'ie', exampleWord: 'Pie', illustrationKey: 'pie', moreWords: ['tie', 'lie', 'chief', 'field'], teacherTip: 'IE says long /ī/ at the end of short words (pie) and often /ē/ inside words (chief).', multiPronunciationNote: 'Two sounds: /ī/ (pie, tie) and /ē/ (chief, field).', segments: ['p', 'ie'] },
  { id: 'vt-ue', pattern: 'ue', phoneme: '/uː/ or /juː/', phonemeKey: 'ue', exampleWord: 'Blue', illustrationKey: 'paint', moreWords: ['glue', 'true', 'cue'], teacherTip: 'UE says /oo/ (blue, glue) or /yoo/ (cue) at word endings.', multiPronunciationNote: 'Two sounds: /uː/ (blue, glue) and /juː/ (cue, rescue).', segments: ['bl', 'ue'] },
  { id: 'vt-oo', pattern: 'oo', phoneme: '/uː/ or /ʊ/', phonemeKey: 'oo', exampleWord: 'Moon', illustrationKey: 'moon', moreWords: ['spoon', 'zoo', 'book', 'foot'], teacherTip: 'OO has two sounds: long /oo/ as in Moon and short /ʊ/ as in Book!', multiPronunciationNote: 'Two distinct sounds: long /uː/ (moon, zoo) and short /ʊ/ (book, foot).', segments: ['m', 'oo', 'n'] },
];

export const DIPHTHONGS: PatternItem[] = [
  { id: 'dp-oi', pattern: 'oi', phoneme: '/ɔɪ/', phonemeKey: 'oi', exampleWord: 'Coin', illustrationKey: 'coin', moreWords: ['boil', 'join', 'soil'], teacherTip: 'OI glides from /o/ to /i/ in the middle of words.', segments: ['c', 'oi', 'n'] },
  { id: 'dp-oy', pattern: 'oy', phoneme: '/ɔɪ/', phonemeKey: 'oy', exampleWord: 'Boy', illustrationKey: 'smile', moreWords: ['toy', 'joy', 'enjoy'], teacherTip: 'OY makes the same gliding /oi/ sound at the end of words or syllables.', segments: ['b', 'oy'] },
  { id: 'dp-ou', pattern: 'ou', phoneme: '/aʊ/', phonemeKey: 'ou', exampleWord: 'Cloud', illustrationKey: 'cloud', moreWords: ['out', 'house', 'mouse'], teacherTip: 'OU usually says /ow/ as in cloud (and rarely /oo/ as in soup).', multiPronunciationNote: 'Usually /aʊ/ (cloud, house); occasionally /uː/ (soup) or /ʌ/ (touch).', segments: ['cl', 'ou', 'd'] },
  { id: 'dp-ow', pattern: 'ow', phoneme: '/aʊ/ or /oʊ/', phonemeKey: 'ow', exampleWord: 'Cow', illustrationKey: 'cow', moreWords: ['now', 'owl', 'snow', 'grow'], teacherTip: 'OW has two jobs: /aʊ/ like Cow and long /ō/ like Snow!', multiPronunciationNote: 'Two major sounds: /aʊ/ (cow, owl) and long /oʊ/ (snow, grow).', segments: ['c', 'ow'] },
];

export const R_CONTROLLED: PatternItem[] = [
  { id: 'rc-ar', pattern: 'ar', phoneme: '/ɑːr/', phonemeKey: 'ar', exampleWord: 'Car', illustrationKey: 'car', moreWords: ['star', 'jar', 'park'], teacherTip: 'AR sounds like a pirate: /ar/ as in car and star.', segments: ['c', 'ar'] },
  { id: 'rc-or', pattern: 'or', phoneme: '/ɔːr/', phonemeKey: 'or', exampleWord: 'Fork', illustrationKey: 'fork', moreWords: ['corn', 'horn', 'storm'], teacherTip: 'Round your lips slightly for /or/ as in fork and corn.', segments: ['f', 'or', 'k'] },
  { id: 'rc-er', pattern: 'er', phoneme: '/ɜːr/', phonemeKey: 'er', exampleWord: 'Fern', illustrationKey: 'leaf', moreWords: ['her', 'herd', 'teacher'], teacherTip: 'ER makes the smooth /er/ sound heard at the end of teacher.', segments: ['f', 'er', 'n'] },
  { id: 'rc-ir', pattern: 'ir', phoneme: '/ɜːr/', phonemeKey: 'ir', exampleWord: 'Bird', illustrationKey: 'bird', moreWords: ['girl', 'shirt', 'stir'], teacherTip: 'IR shares the exact same /er/ sound as er and ur.', segments: ['b', 'ir', 'd'] },
  { id: 'rc-ur', pattern: 'ur', phoneme: '/ɜːr/', phonemeKey: 'ur', exampleWord: 'Surf', illustrationKey: 'wave', moreWords: ['turn', 'burn', 'curl'], teacherTip: 'UR also makes the /er/ sound as in surf and turn.', segments: ['s', 'ur', 'f'] },
];

export const SYLLABLE_DIVISION_WORDS: SyllableWord[] = [
  { id: 'sd-sunset', word: 'sunset', syllables: ['sun', 'set'], typeLabel: 'VC/CV Split', illustrationKey: 'sun', ruleNote: 'Split between consonants n and s: sun | set.' },
  { id: 'sd-rabbit', word: 'rabbit', syllables: ['rab', 'bit'], typeLabel: 'VC/CV Doublet', illustrationKey: 'rabbit', ruleNote: 'Split between twin consonants b and b: rab | bit.' },
  { id: 'sd-napkin', word: 'napkin', syllables: ['nap', 'kin'], typeLabel: 'VC/CV Split', illustrationKey: 'napkin', ruleNote: 'Split between p and k: nap | kin.' },
  { id: 'sd-picnic', word: 'picnic', syllables: ['pic', 'nic'], typeLabel: 'VC/CV Split', illustrationKey: 'picnic', ruleNote: 'Split between c and n: pic | nic.' },
  { id: 'sd-basket', word: 'basket', syllables: ['bas', 'ket'], typeLabel: 'VC/CV Split', illustrationKey: 'basket', ruleNote: 'Split between s and k: bas | ket.' },
  { id: 'sd-magnet', word: 'magnet', syllables: ['mag', 'net'], typeLabel: 'VC/CV Split', illustrationKey: 'magnet', ruleNote: 'Split between g and n: mag | net.' },
];

export const PREFIX_EXAMPLES: AffixExample[] = [
  { id: 'px-un', affix: 'un-', kind: 'prefix', meaning: 'not / opposite of', baseWord: 'happy', combinedWord: 'unhappy', sentence: 'Ben felt unhappy when it rained.' },
  { id: 'px-re', affix: 're-', kind: 'prefix', meaning: 'again', baseWord: 'play', combinedWord: 'replay', sentence: 'Let us replay our favourite song.' },
  { id: 'px-dis', affix: 'dis-', kind: 'prefix', meaning: 'not / away', baseWord: 'like', combinedWord: 'dislike', sentence: 'I dislike cold soup.' },
  { id: 'px-pre', affix: 'pre-', kind: 'prefix', meaning: 'before', baseWord: 'view', combinedWord: 'preview', sentence: 'We can preview the storybook pages.' },
  { id: 'px-mis', affix: 'mis-', kind: 'prefix', meaning: 'wrongly', baseWord: 'read', combinedWord: 'misread', sentence: 'Slow down so you do not misread a word.' },
];

export const SUFFIX_EXAMPLES: AffixExample[] = [
  { id: 'sx-s', affix: '-s', kind: 'suffix', meaning: 'more than one', baseWord: 'cat', combinedWord: 'cats', sentence: 'Three cats slept on the mat.', multiPronunciationNote: '-s says /s/ after voiceless sounds (cats) and /z/ after voiced sounds (dogs).' },
  { id: 'sx-es', affix: '-es', kind: 'suffix', meaning: 'more than one (after s, x, ch, sh)', baseWord: 'box', combinedWord: 'boxes', sentence: 'Put the pins into two boxes.' },
  { id: 'sx-ed', affix: '-ed', kind: 'suffix', meaning: 'already happened (past)', baseWord: 'jump', combinedWord: 'jumped', sentence: 'The frog jumped over a log.', multiPronunciationNote: '-ed has 3 sounds: /t/ (jumped), /d/ (played), and /ɪd/ (wanted).' },
  { id: 'sx-ing', affix: '-ing', kind: 'suffix', meaning: 'happening right now', baseWord: 'sing', combinedWord: 'singing', sentence: 'The little bird is singing in the tree.' },
  { id: 'sx-er', affix: '-er', kind: 'suffix', meaning: 'more (comparing two)', baseWord: 'tall', combinedWord: 'taller', sentence: 'The pine tree is taller than the bush.' },
  { id: 'sx-est', affix: '-est', kind: 'suffix', meaning: 'most (comparing three or more)', baseWord: 'tall', combinedWord: 'tallest', sentence: 'That oak is the tallest tree in the park.' },
  { id: 'sx-ful', affix: '-ful', kind: 'suffix', meaning: 'full of', baseWord: 'help', combinedWord: 'helpful', sentence: 'Mia is very helpful in class.' },
  { id: 'sx-less', affix: '-less', kind: 'suffix', meaning: 'without', baseWord: 'fear', combinedWord: 'fearless', sentence: 'The tiny pup was fearless.' },
  { id: 'sx-ly', affix: '-ly', kind: 'suffix', meaning: 'in a way that is', baseWord: 'slow', combinedWord: 'slowly', sentence: 'The snail moved slowly across the leaf.' },
];

export const CONTRACTIONS: ContractionItem[] = [
  { id: 'ct-im', words: ['I', 'am'], contraction: "I'm", droppedLetters: 'a', sentence: "I'm ready to read!" },
  { id: 'ct-dont', words: ['do', 'not'], contraction: "don't", droppedLetters: 'o', sentence: "Please don't rush the words." },
  { id: 'ct-cant', words: ['can', 'not'], contraction: "can't", droppedLetters: 'no', sentence: "The turtle can't fly." },
  { id: 'ct-youre', words: ['you', 'are'], contraction: "you're", droppedLetters: 'a', sentence: "You're doing a great job!" },
  { id: 'ct-its', words: ['it', 'is'], contraction: "it's", droppedLetters: 'i', sentence: "It's sunny outside today." },
  { id: 'ct-were', words: ['we', 'are'], contraction: "we're", droppedLetters: 'a', sentence: "We're reading together." },
];

export const HIGH_FREQ_WORDS: HighFreqWord[] = [
  { id: 'hf-said', word: 'said', decodablePart: 's _ d', trickyPart: 'ai says /ɛ/', tip: 'Hear /s/ and /d/, and remember ai makes short /e/ here.', sentence: 'Mom said it is time to read.' },
  { id: 'hf-was', word: 'was', decodablePart: 'w _ _', trickyPart: 'a says /ɒ/, s says /z/', tip: 'Starts with /w/, then surprises with /u/ and /z/.', sentence: 'The cat was on the mat.' },
  { id: 'hf-come', word: 'come', decodablePart: 'c _ m', trickyPart: 'o says /ʌ/, silent e', tip: 'Silent e does not make o long here; o says /u/.', sentence: 'Come see the bright moon.' },
  { id: 'hf-some', word: 'some', decodablePart: 's _ m', trickyPart: 'o says /ʌ/, silent e', tip: 'Rhymes with come: /s/ + /u/ + /m/.', sentence: 'Have some sweet red apples.' },
  { id: 'hf-one', word: 'one', decodablePart: '_ n', trickyPart: 'starts with /wʌ/', tip: 'Sounds like "won" even though it starts with o.', sentence: 'I have one big book.' },
  { id: 'hf-two', word: 'two', decodablePart: 't _', trickyPart: 'silent w, o says /uː/', tip: 'Hear /t/ + /oo/; the w is silent just like in twin.', sentence: 'Two ducks swam in the pond.' },
];

// 9 Original Leveled Reading Passages (Preserving Phase 1 3 stories + 6 new Phase 2 passages)
export const READING_LIBRARY_PASSAGES: ReadingLibraryPassage[] = [
  {
    id: 'story-cat-mat',
    title: 'Pat the Cat',
    level: 'beginner',
    levelLabel: 'Level 1 · Stages 1–5',
    stagesCovered: 'Short A & CVC Words',
    illustrationKey: 'cat',
    keyWords: ['Pat', 'cat', 'sat', 'mat', 'hat'],
    sentences: [
      { id: 's1-1', text: 'Pat is a cat.', words: ['Pat', 'is', 'a', 'cat.'] },
      { id: 's1-2', text: 'Pat sat on a mat.', words: ['Pat', 'sat', 'on', 'a', 'mat.'] },
      { id: 's1-3', text: 'A red hat is on Pat.', words: ['A', 'red', 'hat', 'is', 'on', 'Pat.'] },
    ],
    questions: [
      { id: 'q1-1', question: 'Where did Pat sit?', options: ['On a mat', 'In a cup', 'On a bus'], answerIndex: 0 },
      { id: 'q1-2', question: 'What colour is the hat on Pat?', options: ['Blue', 'Red', 'Green'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-sun-dog',
    title: 'A Dog in the Sun',
    level: 'beginner',
    levelLabel: 'Level 1 · Stages 1–5',
    stagesCovered: 'Short U, O & I Words',
    illustrationKey: 'dog',
    keyWords: ['sun', 'dog', 'cup', 'bug', 'sat'],
    sentences: [
      { id: 's2-1', text: 'The big sun is up.', words: ['The', 'big', 'sun', 'is', 'up.'] },
      { id: 's2-2', text: 'A dog ran to a cup.', words: ['A', 'dog', 'ran', 'to', 'a', 'cup.'] },
      { id: 's2-3', text: 'A tiny bug sat on the cup.', words: ['A', 'tiny', 'bug', 'sat', 'on', 'the', 'cup.'] },
    ],
    questions: [
      { id: 'q2-1', question: 'What did the dog run to?', options: ['A map', 'A cup', 'A net'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-moon-bed',
    title: 'Moon and Bed',
    level: 'beginner',
    levelLabel: 'Level 1 · Stages 1–5',
    stagesCovered: 'Short E & I Words',
    illustrationKey: 'moon',
    keyWords: ['moon', 'map', 'bed', 'pig', 'fox', 'net'],
    sentences: [
      { id: 's3-1', text: 'Look up at the moon.', words: ['Look', 'up', 'at', 'the', 'moon.'] },
      { id: 's3-2', text: 'Put the map by the bed.', words: ['Put', 'the', 'map', 'by', 'the', 'bed.'] },
      { id: 's3-3', text: 'A pig and a fox sit in a net.', words: ['A', 'pig', 'and', 'a', 'fox', 'sit', 'in', 'a', 'net.'] },
    ],
    questions: [
      { id: 'q3-1', question: 'What is by the bed?', options: ['A map', 'A pin', 'A box'], answerIndex: 0 },
    ],
  },
  {
    id: 'story-kite-cape',
    title: 'Kate and the Red Kite',
    level: 'intermediate',
    levelLabel: 'Level 2 · Stages 6–12',
    stagesCovered: 'Silent E & Beginning Blends',
    illustrationKey: 'kite',
    keyWords: ['Kate', 'kite', 'cape', 'pine', 'glad', 'clap'],
    sentences: [
      { id: 's4-1', text: 'Kate made a red kite with a tail.', words: ['Kate', 'made', 'a', 'red', 'kite', 'with', 'a', 'tail.'] },
      { id: 's4-2', text: 'She put on her blue cape and ran past the pine tree.', words: ['She', 'put', 'on', 'her', 'blue', 'cape', 'and', 'ran', 'past', 'the', 'pine', 'tree.'] },
      { id: 's4-3', text: 'Her friends clap and are glad to see the kite glide up.', words: ['Her', 'friends', 'clap', 'and', 'are', 'glad', 'to', 'see', 'the', 'kite', 'glide', 'up.'] },
    ],
    questions: [
      { id: 'q4-1', question: 'What did Kate wear?', options: ['A blue cape', 'A pink hat', 'A black vest'], answerIndex: 0 },
      { id: 'q4-2', question: 'What tree did Kate run past?', options: ['An oak tree', 'A pine tree', 'A palm tree'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-frog-ship',
    title: 'The Frog on the Ship',
    level: 'intermediate',
    levelLabel: 'Level 2 · Stages 6–12',
    stagesCovered: 'Blends, Digraphs & Trigraphs',
    illustrationKey: 'ship',
    keyWords: ['frog', 'ship', 'pond', 'splash', 'lamp', 'bright'],
    sentences: [
      { id: 's5-1', text: 'A small green frog sat on a toy ship.', words: ['A', 'small', 'green', 'frog', 'sat', 'on', 'a', 'toy', 'ship.'] },
      { id: 's5-2', text: 'The ship drifted past the thick reeds with a splash.', words: ['The', 'ship', 'drifted', 'past', 'the', 'thick', 'reeds', 'with', 'a', 'splash.'] },
      { id: 's5-3', text: 'At night, a bright lamp lit the dock.', words: ['At', 'night,', 'a', 'bright', 'lamp', 'lit', 'the', 'dock.'] },
    ],
    questions: [
      { id: 'q5-1', question: 'Where did the green frog sit?', options: ['On a drum', 'On a toy ship', 'On a desk'], answerIndex: 1 },
      { id: 'q5-2', question: 'What lit the dock at night?', options: ['A bright lamp', 'A flashlight', 'A star'], answerIndex: 0 },
    ],
  },
  {
    id: 'story-baby-rabbit',
    title: 'Baby Rabbit\'s Picnic',
    level: 'intermediate',
    levelLabel: 'Level 2 · Stages 6–12',
    stagesCovered: 'Closed & Open Syllables',
    illustrationKey: 'rabbit',
    keyWords: ['baby', 'rabbit', 'napkin', 'picnic', 'go', 'happy'],
    sentences: [
      { id: 's6-1', text: 'Baby Rabbit packed a picnic in a basket.', words: ['Baby', 'Rabbit', 'packed', 'a', 'picnic', 'in', 'a', 'basket.'] },
      { id: 's6-2', text: 'She put a clean napkin beside the crisp apples.', words: ['She', 'put', 'a', 'clean', 'napkin', 'beside', 'the', 'crisp', 'apples.'] },
      { id: 's6-3', text: 'We can go sit on the grass and share!', words: ['We', 'can', 'go', 'sit', 'on', 'the', 'grass', 'and', 'share!'] },
    ],
    questions: [
      { id: 'q6-1', question: 'What did Baby Rabbit pack her picnic in?', options: ['A tin box', 'A basket', 'A red bag'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-rainy-boat',
    title: 'A Boat in the Rain',
    level: 'advanced',
    levelLabel: 'Level 3 · Stages 13–20',
    stagesCovered: 'Vowel Teams & Diphthongs',
    illustrationKey: 'boat',
    keyWords: ['rain', 'boat', 'sail', 'cloud', 'boy', 'joy'],
    sentences: [
      { id: 's7-1', text: 'Gray clouds floated over the bay before the rain.', words: ['Gray', 'clouds', 'floated', 'over', 'the', 'bay', 'before', 'the', 'rain.'] },
      { id: 's7-2', text: 'A boy found a gold coin near his wooden boat.', words: ['A', 'boy', 'found', 'a', 'gold', 'coin', 'near', 'his', 'wooden', 'boat.'] },
      { id: 's7-3', text: 'He shouted with joy as the boat began to sail!', words: ['He', 'shouted', 'with', 'joy', 'as', 'the', 'boat', 'began', 'to', 'sail!'] },
    ],
    questions: [
      { id: 'q7-1', question: 'What did the boy find near his boat?', options: ['A gold coin', 'A green leaf', 'A silver bell'], answerIndex: 0 },
      { id: 'q7-2', question: 'What floated over the bay?', options: ['Snowflakes', 'Gray clouds', 'Kites'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-park-bird',
    title: 'The Bird in the Park',
    level: 'advanced',
    levelLabel: 'Level 3 · Stages 13–20',
    stagesCovered: 'R-Controlled & Affixes',
    illustrationKey: 'bird',
    keyWords: ['park', 'bird', 'fern', 'helpful', 'slowly', 'cheerful'],
    sentences: [
      { id: 's8-1', text: 'Early in the morning, a cheerful bird perched by a green fern.', words: ['Early', 'in', 'the', 'morning,', 'a', 'cheerful', 'bird', 'perched', 'by', 'a', 'green', 'fern.'] },
      { id: 's8-2', text: 'The helpful girl walked slowly to the park bench.', words: ['The', 'helpful', 'girl', 'walked', 'slowly', 'to', 'the', 'park', 'bench.'] },
      { id: 's8-3', text: 'She unlocked her lunchbox and shared some warm crumbs.', words: ['She', 'unlocked', 'her', 'lunchbox', 'and', 'shared', 'some', 'warm', 'crumbs.'] },
    ],
    questions: [
      { id: 'q8-1', question: 'Where did the bird perch?', options: ['By a green fern', 'On a red car', 'In a dark cave'], answerIndex: 0 },
      { id: 'q8-2', question: 'How did the girl walk to the bench?', options: ['Loudly', 'Slowly', 'Quickly'], answerIndex: 1 },
    ],
  },
  {
    id: 'story-sunset-friends',
    title: 'Sunset Picnic Together',
    level: 'advanced',
    levelLabel: 'Level 3 · Stages 13–20',
    stagesCovered: 'Contractions, Tricky Words & Fluency',
    illustrationKey: 'sunset',
    keyWords: ["We're", "it's", 'sunset', 'said', 'one', 'two'],
    sentences: [
      { id: 's9-1', text: "Sam said, \"It's almost sunset, and we're ready to eat!\"", words: ['Sam', 'said,', '"It\'s', 'almost', 'sunset,', 'and', 'we\'re', 'ready', 'to', 'eat!"'] },
      { id: 's9-2', text: 'One friend brought two sweet pies and some fruit.', words: ['One', 'friend', 'brought', 'two', 'sweet', 'pies', 'and', 'some', 'fruit.'] },
      { id: 's9-3', text: "They don't want to leave because reading together is fun.", words: ['They', "don't", 'want', 'to', 'leave', 'because', 'reading', 'together', 'is', 'fun.'] },
    ],
    questions: [
      { id: 'q9-1', question: 'How many pies did the friend bring?', options: ['One', 'Two', 'Three'], answerIndex: 1 },
      { id: 'q9-2', question: 'When did the friends eat?', options: ['At sunset', 'At midnight', 'At dawn'], answerIndex: 0 },
    ],
  },
];

export const PHASE2_FLASHCARDS: FlashcardItem[] = [
  // Silent E
  { id: 'fc-se-ae', category: 'silent-e', categoryLabel: 'Silent E', pattern: 'a_e', phoneme: '/eɪ/', phonemeKey: 'ae', exampleWord: 'Cape', illustrationKey: 'cape', moreWords: ['cake', 'made', 'tape'], blendParts: ['c', 'ae', 'p'], note: 'Silent e makes a say its long name.' },
  { id: 'fc-se-ie', category: 'silent-e', categoryLabel: 'Silent E', pattern: 'i_e', phoneme: '/aɪ/', phonemeKey: 'ie', exampleWord: 'Kite', illustrationKey: 'kite', moreWords: ['pine', 'bike', 'smile'], blendParts: ['k', 'ie', 't'], note: 'Silent e makes i say its long name.' },
  { id: 'fc-se-oe', category: 'silent-e', categoryLabel: 'Silent E', pattern: 'o_e', phoneme: '/oʊ/', phonemeKey: 'oe', exampleWord: 'Hope', illustrationKey: 'rabbit', moreWords: ['home', 'note', 'rope'], blendParts: ['h', 'oe', 'p'], note: 'Silent e makes o say its long name.' },
  { id: 'fc-se-ue', category: 'silent-e', categoryLabel: 'Silent E', pattern: 'u_e', phoneme: '/uː/ or /juː/', phonemeKey: 'ue', exampleWord: 'Tube', illustrationKey: 'tube', moreWords: ['cube', 'flute', 'mule'], blendParts: ['t', 'ue', 'b'], note: 'Says /oo/ (tube) or /yoo/ (cube).' },
  // Blends
  ...BEGINNING_BLENDS.map((b) => ({
    id: `fc-${b.id}`,
    category: 'blend' as const,
    categoryLabel: 'Beginning Blend',
    pattern: b.pattern,
    phoneme: b.phoneme,
    phonemeKey: b.phonemeKey,
    exampleWord: b.exampleWord,
    illustrationKey: b.illustrationKey,
    moreWords: b.moreWords,
    blendParts: b.segments,
    note: b.teacherTip,
  })),
  ...ENDING_BLENDS.map((b) => ({
    id: `fc-${b.id}`,
    category: 'blend' as const,
    categoryLabel: 'Ending Blend',
    pattern: b.pattern,
    phoneme: b.phoneme,
    phonemeKey: b.phonemeKey,
    exampleWord: b.exampleWord,
    illustrationKey: b.illustrationKey,
    moreWords: b.moreWords,
    blendParts: b.segments,
    note: b.teacherTip,
  })),
  // Digraphs
  ...CONSONANT_DIGRAPHS.map((d) => ({
    id: `fc-${d.id}`,
    category: 'digraph' as const,
    categoryLabel: 'Consonant Digraph',
    pattern: d.pattern,
    phoneme: d.phoneme,
    phonemeKey: d.phonemeKey,
    exampleWord: d.exampleWord,
    illustrationKey: d.illustrationKey,
    moreWords: d.moreWords,
    blendParts: d.segments,
    note: d.multiPronunciationNote || d.teacherTip,
  })),
  // Trigraphs
  ...TRIGRAPHS.map((t) => ({
    id: `fc-${t.id}`,
    category: 'trigraph' as const,
    categoryLabel: 'Trigraph',
    pattern: t.pattern,
    phoneme: t.phoneme,
    phonemeKey: t.phonemeKey,
    exampleWord: t.exampleWord,
    illustrationKey: t.illustrationKey,
    moreWords: t.moreWords,
    blendParts: t.segments,
    note: t.teacherTip,
  })),
  // Vowel Teams
  ...VOWEL_TEAMS.map((v) => ({
    id: `fc-${v.id}`,
    category: 'vowel-team' as const,
    categoryLabel: 'Vowel Team',
    pattern: v.pattern,
    phoneme: v.phoneme,
    phonemeKey: v.phonemeKey,
    exampleWord: v.exampleWord,
    illustrationKey: v.illustrationKey,
    moreWords: v.moreWords,
    blendParts: v.segments,
    note: v.multiPronunciationNote || v.teacherTip,
  })),
  // Diphthongs
  ...DIPHTHONGS.map((dp) => ({
    id: `fc-${dp.id}`,
    category: 'diphthong' as const,
    categoryLabel: 'Diphthong',
    pattern: dp.pattern,
    phoneme: dp.phoneme,
    phonemeKey: dp.phonemeKey,
    exampleWord: dp.exampleWord,
    illustrationKey: dp.illustrationKey,
    moreWords: dp.moreWords,
    blendParts: dp.segments,
    note: dp.multiPronunciationNote || dp.teacherTip,
  })),
  // R-Controlled
  ...R_CONTROLLED.map((rc) => ({
    id: `fc-${rc.id}`,
    category: 'r-controlled' as const,
    categoryLabel: 'R-Controlled Vowel',
    pattern: rc.pattern,
    phoneme: rc.phoneme,
    phonemeKey: rc.phonemeKey,
    exampleWord: rc.exampleWord,
    illustrationKey: rc.illustrationKey,
    moreWords: rc.moreWords,
    blendParts: rc.segments,
    note: rc.teacherTip,
  })),
];
