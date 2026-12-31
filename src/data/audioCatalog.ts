export type EnglishAccent = 'en-GB' | 'en-US';

export type AudioAssetCategory =
  | 'letter-names'
  | 'phonemes'
  | 'vowels'
  | 'digraphs'
  | 'blends'
  | 'words'
  | 'sentences'
  | 'stories';

export type PhonemeGroup =
  | 'consonant-continuous'
  | 'consonant-stop'
  | 'digraph'
  | 'short-vowel'
  | 'long-vowel'
  | 'diphthong'
  | 'r-controlled';

export interface Phoneme44Entry {
  id: string;
  key: string;
  grapheme: string;
  diacritic?: string;
  ipaUK: string;
  ipaUS: string;
  group: PhonemeGroup;
  groupLabel: string;
  exampleWord: string;
  wordSegments: string[];
  correctDemoCue: string;
  avoidCue: string;
  ttsText: string;
  ttsStyleUK: string;
  ttsStyleUS: string;
  audioPath: string;
  letterNamePath?: string;
}

export interface AudioAssetSlot {
  id: string;
  label: string;
  category: AudioAssetCategory;
  path: string;
  hint: string;
}

export type AudioChecklistCriterionId =
  | 'matchesPhoneme'
  | 'notLetterName'
  | 'noSchwa'
  | 'accurateVowel'
  | 'clearNatural'
  | 'naturalBlend'
  | 'consistentAcrossLessons';

export const AUDIO_QUALITY_CRITERIA: Array<{
  id: AudioChecklistCriterionId;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'matchesPhoneme',
    shortLabel: 'Matches phoneme',
    description: 'Sound matches the exact target phoneme',
  },
  {
    id: 'notLetterName',
    shortLabel: 'Not letter name',
    description: 'Sound does not sound like the alphabet letter name',
  },
  {
    id: 'noSchwa',
    shortLabel: 'No extra "uh"',
    description: 'No unwanted schwa vowel ("muh", "suh", "puh") added',
  },
  {
    id: 'accurateVowel',
    shortLabel: 'Accurate vowel',
    description: 'Short/long vowel is crisp, distinct, and accent-consistent',
  },
  {
    id: 'clearNatural',
    shortLabel: 'Clear & natural',
    description: 'Voice sounds warm, clear, natural, and child-friendly',
  },
  {
    id: 'naturalBlend',
    shortLabel: 'Blends naturally',
    description: 'Word pronunciation matches the blended phoneme sequence',
  },
  {
    id: 'consistentAcrossLessons',
    shortLabel: 'Consistent accent',
    description: 'Pronunciation stays consistent across lessons and activities',
  },
];

// Complete 44 commonly taught English phonemes with phonics diacritics & precision articulation cues
export const PHONEMES_44_CATALOG: Phoneme44Entry[] = [
  // Continuous Consonants (11)
  {
    id: 'ph-m',
    key: 'm',
    grapheme: 'm',
    ipaUK: '/m/',
    ipaUS: '/m/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Moon',
    wordSegments: ['m', 'oo', 'n'],
    correctDemoCue: 'mmm (closed lips nasal hum)',
    avoidCue: 'muh, em',
    ttsText: 'mmm',
    ttsStyleUK: 'Warm British primary phonics teacher demonstrating ONLY the pure continuous /m/ consonant hum with lips closed, zero trailing uh vowel',
    ttsStyleUS: 'Warm American primary phonics teacher demonstrating ONLY the pure continuous /m/ consonant hum with lips closed, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-m.mp3',
    letterNamePath: '/audio/letter-names/letter-m.mp3',
  },
  {
    id: 'ph-s',
    key: 's',
    grapheme: 's',
    ipaUK: '/s/',
    ipaUS: '/s/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Sun',
    wordSegments: ['s', 'u', 'n'],
    correctDemoCue: 'sss (soft unvoiced snake hiss)',
    avoidCue: 'suh, ess',
    ttsText: 'sss',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the soft unvoiced /s/ hiss, like a quiet snake, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the soft unvoiced /s/ hiss, like a quiet snake, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-s.mp3',
    letterNamePath: '/audio/letter-names/letter-s.mp3',
  },
  {
    id: 'ph-f',
    key: 'f',
    grapheme: 'f',
    ipaUK: '/f/',
    ipaUS: '/f/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Fish',
    wordSegments: ['f', 'i', 'sh'],
    correctDemoCue: 'fff (top teeth on lip, soft air)',
    avoidCue: 'fuh, eff',
    ttsText: 'fff',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the unvoiced /f/ air stream with top teeth on bottom lip, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the unvoiced /f/ air stream with top teeth on bottom lip, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-f.mp3',
    letterNamePath: '/audio/letter-names/letter-f.mp3',
  },
  {
    id: 'ph-n',
    key: 'n',
    grapheme: 'n',
    ipaUK: '/n/',
    ipaUS: '/n/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Nest',
    wordSegments: ['n', 'e', 's', 't'],
    correctDemoCue: 'nnn (tongue behind upper teeth)',
    avoidCue: 'nuh, en',
    ttsText: 'nnn',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the pure continuous /n/ nasal sound with tongue behind top teeth, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the pure continuous /n/ nasal sound with tongue behind top teeth, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-n.mp3',
    letterNamePath: '/audio/letter-names/letter-n.mp3',
  },
  {
    id: 'ph-l',
    key: 'l',
    grapheme: 'l',
    ipaUK: '/l/',
    ipaUS: '/l/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Lion',
    wordSegments: ['l', 'i', 'o', 'n'],
    correctDemoCue: 'lll (light alveolar lateral)',
    avoidCue: 'luh, ell',
    ttsText: 'lll',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the light /l/ consonant sound with tongue tip behind top teeth, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the light /l/ consonant sound with tongue tip behind top teeth, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-l.mp3',
    letterNamePath: '/audio/letter-names/letter-l.mp3',
  },
  {
    id: 'ph-r',
    key: 'r',
    grapheme: 'r',
    ipaUK: '/r/',
    ipaUS: '/ɹ/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Rain',
    wordSegments: ['r', 'ai', 'n'],
    correctDemoCue: 'rrr (rounded English r, no ruh)',
    avoidCue: 'ruh, ar',
    ttsText: 'rrr',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the initial English /r/ consonant sound as at the start of rain, never ruh or ar',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the initial American English /ɹ/ consonant sound as at the start of rain, never ruh or ar',
    audioPath: '/audio/phonemes/phoneme-r.mp3',
    letterNamePath: '/audio/letter-names/letter-r.mp3',
  },
  {
    id: 'ph-v',
    key: 'v',
    grapheme: 'v',
    ipaUK: '/v/',
    ipaUS: '/v/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Van',
    wordSegments: ['v', 'a', 'n'],
    correctDemoCue: 'vvv (voiced teeth-on-lip buzz)',
    avoidCue: 'vuh, vee',
    ttsText: 'vvv',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the voiced /v/ vibration with top teeth on bottom lip, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the voiced /v/ vibration with top teeth on bottom lip, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-v.mp3',
    letterNamePath: '/audio/letter-names/letter-v.mp3',
  },
  {
    id: 'ph-z',
    key: 'z',
    grapheme: 'z',
    ipaUK: '/z/',
    ipaUS: '/z/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Zoo',
    wordSegments: ['z', 'oo'],
    correctDemoCue: 'zzz (voiced bee buzz)',
    avoidCue: 'zuh, zed/zee',
    ttsText: 'zzz',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the voiced /z/ bee buzz sound, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the voiced /z/ bee buzz sound, zero trailing uh vowel',
    audioPath: '/audio/phonemes/phoneme-z.mp3',
    letterNamePath: '/audio/letter-names/letter-z.mp3',
  },
  {
    id: 'ph-h',
    key: 'h',
    grapheme: 'h',
    ipaUK: '/h/',
    ipaUS: '/h/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Hat',
    wordSegments: ['h', 'a', 't'],
    correctDemoCue: 'soft breathy /h/ sigh',
    avoidCue: 'huh, aitch',
    ttsText: 'hhh',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the soft breathy unvoiced /h/ exhale as at the start of hat, zero vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the soft breathy unvoiced /h/ exhale as at the start of hat, zero vowel',
    audioPath: '/audio/phonemes/phoneme-h.mp3',
    letterNamePath: '/audio/letter-names/letter-h.mp3',
  },
  {
    id: 'ph-w',
    key: 'w',
    grapheme: 'w',
    ipaUK: '/w/',
    ipaUS: '/w/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Web',
    wordSegments: ['w', 'e', 'b'],
    correctDemoCue: 'rounded-lip glide /w/',
    avoidCue: 'wuh, double-u',
    ttsText: 'wh',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the short rounded-lip /w/ glide sound as at the start of web, never wuh or double-u',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the short rounded-lip /w/ glide sound as at the start of web, never wuh or double-u',
    audioPath: '/audio/phonemes/phoneme-w.mp3',
    letterNamePath: '/audio/letter-names/letter-w.mp3',
  },
  {
    id: 'ph-y',
    key: 'y',
    grapheme: 'y',
    ipaUK: '/j/',
    ipaUS: '/j/',
    group: 'consonant-continuous',
    groupLabel: 'Continuous Consonant',
    exampleWord: 'Yarn',
    wordSegments: ['y', 'ar', 'n'],
    correctDemoCue: 'palatal glide /y/',
    avoidCue: 'yuh, why',
    ttsText: 'yy',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the short /j/ glide consonant sound as at the very start of yes and yarn, never the letter name why',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the short /j/ glide consonant sound as at the very start of yes and yarn, never the letter name why',
    audioPath: '/audio/phonemes/phoneme-y.mp3',
    letterNamePath: '/audio/letter-names/letter-y.mp3',
  },

  // Crisp Stop Consonants (7)
  {
    id: 'ph-p',
    key: 'p',
    grapheme: 'p',
    ipaUK: '/p/',
    ipaUS: '/p/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Pig',
    wordSegments: ['p', 'i', 'g'],
    correctDemoCue: 'crisp unvoiced lip puff /p/',
    avoidCue: 'puh, pee',
    ttsText: 'p',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the ultra-short unvoiced /p/ lip puff sound like the p at the end of cup, whisper quiet, zero trailing uh vowel, never pee',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the ultra-short unvoiced /p/ lip puff sound like the p at the end of cup, whisper quiet, zero trailing uh vowel, never pee',
    audioPath: '/audio/phonemes/phoneme-p.mp3',
    letterNamePath: '/audio/letter-names/letter-p.mp3',
  },
  {
    id: 'ph-b',
    key: 'b',
    grapheme: 'b',
    ipaUK: '/b/',
    ipaUS: '/b/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Ball',
    wordSegments: ['b', 'a', 'l', 'l'],
    correctDemoCue: 'quick voiced bounce /b/',
    avoidCue: 'buh, bee',
    ttsText: 'b',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the ultra-short clipped voiced /b/ stop sound as at the start of bat, lasting a tiny split-second without dragging into buh, never the letter name bee',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the ultra-short clipped voiced /b/ stop sound as at the start of bat, lasting a tiny split-second without dragging into buh, never the letter name bee',
    audioPath: '/audio/phonemes/phoneme-b.mp3',
    letterNamePath: '/audio/letter-names/letter-b.mp3',
  },
  {
    id: 'ph-t',
    key: 't',
    grapheme: 't',
    ipaUK: '/t/',
    ipaUS: '/t/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Tiger',
    wordSegments: ['t', 'igh', 'g', 'er'],
    correctDemoCue: 'short whisper tongue tap /t/',
    avoidCue: 'tuh, tee',
    ttsText: 't',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the crisp unvoiced /t/ tongue tap like the t at the end of cat, zero trailing uh vowel, never tee',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the crisp unvoiced /t/ tongue tap like the t at the end of cat, zero trailing uh vowel, never tee',
    audioPath: '/audio/phonemes/phoneme-t.mp3',
    letterNamePath: '/audio/letter-names/letter-t.mp3',
  },
  {
    id: 'ph-d',
    key: 'd',
    grapheme: 'd',
    ipaUK: '/d/',
    ipaUS: '/d/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Dog',
    wordSegments: ['d', 'o', 'g'],
    correctDemoCue: 'quick voiced tap /d/',
    avoidCue: 'duh, dee',
    ttsText: 'd',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the very short clipped voiced /d/ stop sound without dragging into duh, never dee',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the very short clipped voiced /d/ stop sound without dragging into duh, never dee',
    audioPath: '/audio/phonemes/phoneme-d.mp3',
    letterNamePath: '/audio/letter-names/letter-d.mp3',
  },
  {
    id: 'ph-k',
    key: 'k',
    grapheme: 'c / k / ck',
    ipaUK: '/k/',
    ipaUS: '/k/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Cat',
    wordSegments: ['c', 'a', 't'],
    correctDemoCue: 'crisp back-tongue release /k/',
    avoidCue: 'kuh, kay / see',
    ttsText: 'k',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the crisp unvoiced /k/ sound like the k at the end of book, zero trailing uh vowel, never kay',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the crisp unvoiced /k/ sound like the k at the end of book, zero trailing uh vowel, never kay',
    audioPath: '/audio/phonemes/phoneme-k.mp3',
    letterNamePath: '/audio/letter-names/letter-k.mp3',
  },
  {
    id: 'ph-g',
    key: 'g',
    grapheme: 'g',
    ipaUK: '/ɡ/',
    ipaUS: '/ɡ/',
    group: 'consonant-stop',
    groupLabel: 'Stop Consonant',
    exampleWord: 'Goat',
    wordSegments: ['g', 'oa', 't'],
    correctDemoCue: 'short voiced back release /g/',
    avoidCue: 'guh, jee',
    ttsText: 'g',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the short clipped hard /g/ sound as at the start of goat, minimal vowel release, never jee',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the short clipped hard /g/ sound as at the start of goat, minimal vowel release, never jee',
    audioPath: '/audio/phonemes/phoneme-g.mp3',
    letterNamePath: '/audio/letter-names/letter-g.mp3',
  },
  {
    id: 'ph-j',
    key: 'j',
    grapheme: 'j / dge',
    ipaUK: '/dʒ/',
    ipaUS: '/dʒ/',
    group: 'consonant-stop',
    groupLabel: 'Affricate Consonant',
    exampleWord: 'Jam',
    wordSegments: ['j', 'a', 'm'],
    correctDemoCue: 'crisp voiced /dʒ/',
    avoidCue: 'juh, jay',
    ttsText: 'dge',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the crisp voiced /dʒ/ sound as at the end of badge, minimal release, never jay',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the crisp voiced /dʒ/ sound as at the end of badge, minimal release, never jay',
    audioPath: '/audio/phonemes/phoneme-j.mp3',
    letterNamePath: '/audio/letter-names/letter-j.mp3',
  },

  // Consonant Digraphs & Nasal / Affricate (7)
  {
    id: 'ph-ch',
    key: 'ch',
    grapheme: 'ch / tch',
    ipaUK: '/tʃ/',
    ipaUS: '/tʃ/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'Chip',
    wordSegments: ['ch', 'i', 'p'],
    correctDemoCue: 'crisp train puff /ch/',
    avoidCue: 'chuh, c-h',
    ttsText: 'ch',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the crisp unvoiced /tʃ/ digraph puff like ch at the end of watch, zero uh vowel',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the crisp unvoiced /tʃ/ digraph puff like ch at the end of watch, zero uh vowel',
    audioPath: '/audio/digraphs/digraph-ch.mp3',
  },
  {
    id: 'ph-sh',
    key: 'sh',
    grapheme: 'sh',
    ipaUK: '/ʃ/',
    ipaUS: '/ʃ/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'Ship',
    wordSegments: ['sh', 'i', 'p'],
    correctDemoCue: 'shhh (quiet finger-on-lips sound)',
    avoidCue: 'shuh, s-h',
    ttsText: 'shhh',
    ttsStyleUK: 'Warm British phonics teacher demonstrating ONLY the soft continuous /ʃ/ shush sound, finger on lips, zero trailing uh vowel',
    ttsStyleUS: 'Warm American phonics teacher demonstrating ONLY the soft continuous /ʃ/ shush sound, finger on lips, zero trailing uh vowel',
    audioPath: '/audio/digraphs/digraph-sh.mp3',
  },
  {
    id: 'ph-th-unvoiced',
    key: 'th',
    grapheme: 'th (unvoiced)',
    ipaUK: '/θ/',
    ipaUS: '/θ/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'Thumb',
    wordSegments: ['th', 'u', 'm', 'b'],
    correctDemoCue: 'soft air over tongue tip /θ/',
    avoidCue: 'thuh, fuh',
    ttsText: 'thhh',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the soft unvoiced /θ/ air stream over tongue tip as at the start of thin and thumb, no voice, no uh vowel',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the soft unvoiced /θ/ air stream over tongue tip as at the start of thin and thumb, no voice, no uh vowel',
    audioPath: '/audio/digraphs/digraph-th.mp3',
  },
  {
    id: 'ph-th-voiced',
    key: 'thvoiced',
    grapheme: 'th (voiced)',
    ipaUK: '/ð/',
    ipaUS: '/ð/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'This',
    wordSegments: ['thvoiced', 'i', 's'],
    correctDemoCue: 'buzzy tongue-tip vibration /ð/',
    avoidCue: 'duh, thuh',
    ttsText: 'thhh',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the voiced vibrating /ð/ consonant sound as at the start of this and that, continuous buzz, minimal uh',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the voiced vibrating /ð/ consonant sound as at the start of this and that, continuous buzz, minimal uh',
    audioPath: '/audio/digraphs/digraph-th-voiced.mp3',
  },
  {
    id: 'ph-ng',
    key: 'ng',
    grapheme: 'ng',
    ipaUK: '/ŋ/',
    ipaUS: '/ŋ/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'Ring',
    wordSegments: ['r', 'i', 'ng'],
    correctDemoCue: 'nasal ring hum /ŋ/',
    avoidCue: 'n-g, nuh-guh',
    ttsText: 'nggg',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the continuous nasal /ŋ/ hum sound heard at the end of ring and sing',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the continuous nasal /ŋ/ hum sound heard at the end of ring and sing',
    audioPath: '/audio/digraphs/digraph-ng.mp3',
  },
  {
    id: 'ph-wh',
    key: 'wh',
    grapheme: 'wh',
    ipaUK: '/w/',
    ipaUS: '/w/',
    group: 'digraph',
    groupLabel: 'Consonant Digraph',
    exampleWord: 'Whale',
    wordSegments: ['wh', 'ae', 'l'],
    correctDemoCue: 'airy glide /w/ (no "uh")',
    avoidCue: 'wuh, w-h',
    ttsText: 'wh',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the clean /w/ digraph sound as at the start of whale and whip, zero uh vowel',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the slightly airy /hw/ or /w/ digraph sound as at the start of whale and whip, zero uh vowel',
    audioPath: '/audio/digraphs/digraph-wh.mp3',
  },
  {
    id: 'ph-zh',
    key: 'zh',
    grapheme: 's / si (zh)',
    ipaUK: '/ʒ/',
    ipaUS: '/ʒ/',
    group: 'digraph',
    groupLabel: 'Consonant Sound',
    exampleWord: 'Treasure',
    wordSegments: ['t', 'r', 'e', 'zh', 'er'],
    correctDemoCue: 'voiced /zh/ buzz as in treasure',
    avoidCue: 'juh, shuh',
    ttsText: 'zhhh',
    ttsStyleUK: 'British phonics teacher demonstrating ONLY the continuous voiced /ʒ/ sound heard in the middle of treasure and measure',
    ttsStyleUS: 'American phonics teacher demonstrating ONLY the continuous voiced /ʒ/ sound heard in the middle of treasure and measure',
    audioPath: '/audio/digraphs/digraph-zh.mp3',
  },

  // Short Vowels (5) with Breve Diacritics
  {
    id: 'ph-short-a',
    key: 'a',
    grapheme: 'a (short)',
    diacritic: 'ă',
    ipaUK: '/æ/',
    ipaUS: '/æ/',
    group: 'short-vowel',
    groupLabel: 'Short Vowel',
    exampleWord: 'Apple',
    wordSegments: ['a', 'p', 'p', 'l', 'e'],
    correctDemoCue: 'open short /æ/ as in cat, apple',
    avoidCue: 'ay (letter name A)',
    ttsText: 'aa',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the short open vowel /æ/ as in apple and cat, crisp and clear, NEVER ah like father and NEVER ay',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the short open vowel /æ/ as in apple and cat, crisp and clear, NEVER ah like father and NEVER ay',
    audioPath: '/audio/vowels/short-a.mp3',
    letterNamePath: '/audio/letter-names/letter-a.mp3',
  },
  {
    id: 'ph-short-e',
    key: 'e',
    grapheme: 'e (short)',
    diacritic: 'ĕ',
    ipaUK: '/e/',
    ipaUS: '/ɛ/',
    group: 'short-vowel',
    groupLabel: 'Short Vowel',
    exampleWord: 'Egg',
    wordSegments: ['e', 'g', 'g'],
    correctDemoCue: 'crisp short /ɛ/ as in bed, egg',
    avoidCue: 'ee (letter name E)',
    ttsText: 'ehh',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the short front vowel /e/ as in egg, red, and bed (never /æ/ like cat, never the letter name ee)',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the short front vowel /ɛ/ as in egg, red, and bed (never /æ/ like cat, never the letter name ee)',
    audioPath: '/audio/vowels/short-e.mp3',
    letterNamePath: '/audio/letter-names/letter-e.mp3',
  },
  {
    id: 'ph-short-i',
    key: 'i',
    grapheme: 'i (short)',
    diacritic: 'ĭ',
    ipaUK: '/ɪ/',
    ipaUS: '/ɪ/',
    group: 'short-vowel',
    groupLabel: 'Short Vowel',
    exampleWord: 'Igloo',
    wordSegments: ['i', 'g', 'l', 'oo'],
    correctDemoCue: 'relaxed quick /ɪ/ as in sit, igloo',
    avoidCue: 'eye (letter name I) or ee',
    ttsText: 'ih',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the short relaxed vowel /ɪ/ as in igloo and sit, crisp and clear, NEVER eye or ee',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the short relaxed vowel /ɪ/ as in igloo and sit, crisp and clear, NEVER eye or ee',
    audioPath: '/audio/vowels/short-i.mp3',
    letterNamePath: '/audio/letter-names/letter-i.mp3',
  },
  {
    id: 'ph-short-o',
    key: 'o',
    grapheme: 'o (short)',
    diacritic: 'ŏ',
    ipaUK: '/ɒ/',
    ipaUS: '/ɑ/',
    group: 'short-vowel',
    groupLabel: 'Short Vowel',
    exampleWord: 'Octopus',
    wordSegments: ['o', 'c', 't', 'o', 'p', 'u', 's'],
    correctDemoCue: 'short /ɒ/ (UK hot) or /ɑ/ (US hot)',
    avoidCue: 'oh (letter name O)',
    ttsText: 'o',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British short rounded vowel /ɒ/ as in octopus, hot, and ox, crisp and clear, NEVER oh',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American short open vowel /ɑ/ as in octopus, hot, and ox, crisp and clear, NEVER oh',
    audioPath: '/audio/vowels/short-o.mp3',
    letterNamePath: '/audio/letter-names/letter-o.mp3',
  },
  {
    id: 'ph-short-u',
    key: 'u',
    grapheme: 'u (short)',
    diacritic: 'ŭ',
    ipaUK: '/ʌ/',
    ipaUS: '/ʌ/',
    group: 'short-vowel',
    groupLabel: 'Short Vowel',
    exampleWord: 'Umbrella',
    wordSegments: ['u', 'm', 'b', 'r', 'e', 'l', 'a'],
    correctDemoCue: 'short open /ʌ/ as in sun, cup',
    avoidCue: 'you (letter name U)',
    ttsText: 'uhh',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the short central vowel /ʌ/ as in up, umbrella, sun, and cup, crisp and clear, NEVER you',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the short central vowel /ʌ/ as in up, umbrella, sun, and cup, crisp and clear, NEVER you',
    audioPath: '/audio/vowels/short-u.mp3',
    letterNamePath: '/audio/letter-names/letter-u.mp3',
  },

  // Long Vowels (5) with Macron Diacritics
  {
    id: 'ph-long-a',
    key: 'ae',
    grapheme: 'a_e / ai / ay',
    diacritic: 'ā',
    ipaUK: '/eɪ/',
    ipaUS: '/eɪ/',
    group: 'long-vowel',
    groupLabel: 'Long Vowel',
    exampleWord: 'Rain',
    wordSegments: ['r', 'ai', 'n'],
    correctDemoCue: 'long /eɪ/ glide as in cake, rain',
    avoidCue: 'short /æ/',
    ttsText: 'ay',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the long A vowel /eɪ/ as in rain and cake',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the long A vowel /eɪ/ as in rain and cake',
    audioPath: '/audio/vowels/long-a.mp3',
  },
  {
    id: 'ph-long-e',
    key: 'ee',
    grapheme: 'ee / ea',
    diacritic: 'ē',
    ipaUK: '/iː/',
    ipaUS: '/i/',
    group: 'long-vowel',
    groupLabel: 'Long Vowel',
    exampleWord: 'Tree',
    wordSegments: ['t', 'r', 'ee'],
    correctDemoCue: 'long smiling /iː/ as in tree, leaf',
    avoidCue: 'short /ɪ/',
    ttsText: 'ee',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the long E vowel /iː/ as in tree and leaf',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the long E vowel /i/ as in tree and leaf',
    audioPath: '/audio/vowels/long-e.mp3',
  },
  {
    id: 'ph-long-i',
    key: 'ie',
    grapheme: 'i_e / igh / ie',
    diacritic: 'ī',
    ipaUK: '/aɪ/',
    ipaUS: '/aɪ/',
    group: 'long-vowel',
    groupLabel: 'Long Vowel',
    exampleWord: 'Kite',
    wordSegments: ['k', 'ie', 't'],
    correctDemoCue: 'long /aɪ/ as in kite, night',
    avoidCue: 'short /ɪ/',
    ttsText: 'eye',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the long I vowel /aɪ/ as in kite and night',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the long I vowel /aɪ/ as in kite and night',
    audioPath: '/audio/vowels/long-i.mp3',
  },
  {
    id: 'ph-long-o',
    key: 'oe',
    grapheme: 'o_e / oa / ow',
    diacritic: 'ō',
    ipaUK: '/əʊ/',
    ipaUS: '/oʊ/',
    group: 'long-vowel',
    groupLabel: 'Long Vowel',
    exampleWord: 'Boat',
    wordSegments: ['b', 'oa', 't'],
    correctDemoCue: 'long /oʊ/ or /əʊ/ as in boat, hope',
    avoidCue: 'short /ɒ/',
    ttsText: 'oh',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British long O vowel /əʊ/ as in boat and hope',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American long O vowel /oʊ/ as in boat and hope',
    audioPath: '/audio/vowels/long-o.mp3',
  },
  {
    id: 'ph-long-u',
    key: 'ue',
    grapheme: 'u_e / ue',
    diacritic: 'ū',
    ipaUK: '/juː/',
    ipaUS: '/ju/',
    group: 'long-vowel',
    groupLabel: 'Long Vowel',
    exampleWord: 'Cube',
    wordSegments: ['c', 'ue', 'b'],
    correctDemoCue: 'long /juː/ as in cube, mule',
    avoidCue: 'short /ʌ/',
    ttsText: 'you',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the long U vowel /juː/ as in cube and mule',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the long U vowel /ju/ as in cube and mule',
    audioPath: '/audio/vowels/long-u.mp3',
  },

  // Vowel Teams & Diphthongs (4)
  {
    id: 'ph-oo-long',
    key: 'oo',
    grapheme: 'oo (long)',
    diacritic: 'ōō',
    ipaUK: '/uː/',
    ipaUS: '/u/',
    group: 'diphthong',
    groupLabel: 'Vowel Team',
    exampleWord: 'Moon',
    wordSegments: ['m', 'oo', 'n'],
    correctDemoCue: 'rounded long /uː/ as in moon',
    avoidCue: 'short /ʊ/ as in book',
    ttsText: 'ooh',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the long oo vowel /uː/ as in moon and zoo',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the long oo vowel /u/ as in moon and zoo',
    audioPath: '/audio/vowels/oo-long.mp3',
  },
  {
    id: 'ph-oo-short',
    key: 'ooshort',
    grapheme: 'oo (short)',
    diacritic: 'ŏŏ',
    ipaUK: '/ʊ/',
    ipaUS: '/ʊ/',
    group: 'diphthong',
    groupLabel: 'Vowel Team',
    exampleWord: 'Book',
    wordSegments: ['b', 'ooshort', 'k'],
    correctDemoCue: 'relaxed short /ʊ/ as in book, foot',
    avoidCue: 'long /uː/ as in moon',
    ttsText: 'uuh',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the short relaxed oo vowel /ʊ/ as in book, foot, and look (short and lax, NEVER long ooh like moon)',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the short relaxed oo vowel /ʊ/ as in book, foot, and look (short and lax, NEVER long ooh like moon)',
    audioPath: '/audio/vowels/oo-short.mp3',
  },
  {
    id: 'ph-oi',
    key: 'oi',
    grapheme: 'oi / oy',
    ipaUK: '/ɔɪ/',
    ipaUS: '/ɔɪ/',
    group: 'diphthong',
    groupLabel: 'Diphthong',
    exampleWord: 'Coin',
    wordSegments: ['c', 'oi', 'n'],
    correctDemoCue: 'sliding diphthong /ɔɪ/ as in coin, boy',
    avoidCue: 'single flat vowel',
    ttsText: 'oy',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the /ɔɪ/ diphthong sound as in coin and boy',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the /ɔɪ/ diphthong sound as in coin and boy',
    audioPath: '/audio/vowels/oi.mp3',
  },
  {
    id: 'ph-ou',
    key: 'ou',
    grapheme: 'ou / ow',
    ipaUK: '/aʊ/',
    ipaUS: '/aʊ/',
    group: 'diphthong',
    groupLabel: 'Diphthong',
    exampleWord: 'Cloud',
    wordSegments: ['c', 'l', 'ou', 'd'],
    correctDemoCue: 'open-to-rounded /aʊ/ as in cloud, cow',
    avoidCue: 'long /oʊ/',
    ttsText: 'ow',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the /aʊ/ diphthong sound as in cloud and cow',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the /aʊ/ diphthong sound as in cloud and cow',
    audioPath: '/audio/vowels/ou.mp3',
  },

  // R-Controlled Vowels (5)
  {
    id: 'ph-ar',
    key: 'ar',
    grapheme: 'ar',
    ipaUK: '/ɑː/',
    ipaUS: '/ɑɹ/',
    group: 'r-controlled',
    groupLabel: 'R-Controlled Vowel',
    exampleWord: 'Star',
    wordSegments: ['s', 't', 'ar'],
    correctDemoCue: 'open /ɑː/ (UK) or r-colored /ɑɹ/ (US) as in star',
    avoidCue: 'short /æ/ + separate r',
    ttsText: 'ar',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British /ɑː/ vowel sound as in star and jar',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American r-controlled /ɑɹ/ sound as in star and jar',
    audioPath: '/audio/vowels/ar.mp3',
  },
  {
    id: 'ph-or',
    key: 'or',
    grapheme: 'or / aw / au',
    ipaUK: '/ɔː/',
    ipaUS: '/ɔɹ/',
    group: 'r-controlled',
    groupLabel: 'R-Controlled Vowel',
    exampleWord: 'Fork',
    wordSegments: ['f', 'or', 'k'],
    correctDemoCue: 'rounded /ɔː/ (UK) or /ɔɹ/ (US) as in fork',
    avoidCue: 'short /ɒ/ + separate r',
    ttsText: 'or',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British /ɔː/ vowel sound as in fork and corn',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American r-controlled /ɔɹ/ sound as in fork and corn',
    audioPath: '/audio/vowels/or.mp3',
  },
  {
    id: 'ph-er',
    key: 'er',
    grapheme: 'er / ir / ur',
    ipaUK: '/ɜː/',
    ipaUS: '/ɝ/',
    group: 'r-controlled',
    groupLabel: 'R-Controlled Vowel',
    exampleWord: 'Bird',
    wordSegments: ['b', 'er', 'd'],
    correctDemoCue: 'bossy-r /ɜː/ (UK) or /ɝ/ (US) as in bird, fur',
    avoidCue: 'short /ɛ/ + r',
    ttsText: 'er',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British /ɜː/ vowel sound as in bird, herd, and turn',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American r-controlled /ɝ/ sound as in bird, herd, and turn',
    audioPath: '/audio/vowels/er.mp3',
  },
  {
    id: 'ph-air',
    key: 'air',
    grapheme: 'air / are',
    ipaUK: '/eə/',
    ipaUS: '/ɛɹ/',
    group: 'r-controlled',
    groupLabel: 'R-Controlled Vowel',
    exampleWord: 'Chair',
    wordSegments: ['ch', 'air'],
    correctDemoCue: 'vowel+r /eə/ (UK) or /ɛɹ/ (US) as in chair',
    avoidCue: 'separated a-i-r',
    ttsText: 'air',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British /eə/ sound as in chair and square',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American /ɛɹ/ sound as in chair and square',
    audioPath: '/audio/vowels/air.mp3',
  },
  {
    id: 'ph-ear',
    key: 'ear',
    grapheme: 'ear / eer',
    ipaUK: '/ɪə/',
    ipaUS: '/ɪɹ/',
    group: 'r-controlled',
    groupLabel: 'R-Controlled Vowel',
    exampleWord: 'Ear',
    wordSegments: ['ear'],
    correctDemoCue: 'vowel+r /ɪə/ (UK) or /ɪɹ/ (US) as in ear, deer',
    avoidCue: 'letter name E + R',
    ttsText: 'ear',
    ttsStyleUK: 'Warm British phonics teacher pronouncing ONLY the British /ɪə/ sound as in ear and deer',
    ttsStyleUS: 'Warm American phonics teacher pronouncing ONLY the American /ɪɹ/ sound as in ear and deer',
    audioPath: '/audio/vowels/ear.mp3',
  },
];

// Direct map from internal phoneme keys (including spelling aliases) to /audio/ filenames
const PHONEME_AUDIO_FILE_MAP: Record<string, string> = {
  m: '/audio/phonemes/phoneme-m.mp3',
  s: '/audio/phonemes/phoneme-s.mp3',
  f: '/audio/phonemes/phoneme-f.mp3',
  n: '/audio/phonemes/phoneme-n.mp3',
  l: '/audio/phonemes/phoneme-l.mp3',
  r: '/audio/phonemes/phoneme-r.mp3',
  v: '/audio/phonemes/phoneme-v.mp3',
  z: '/audio/phonemes/phoneme-z.mp3',
  h: '/audio/phonemes/phoneme-h.mp3',
  w: '/audio/phonemes/phoneme-w.mp3',
  y: '/audio/phonemes/phoneme-y.mp3',
  p: '/audio/phonemes/phoneme-p.mp3',
  b: '/audio/phonemes/phoneme-b.mp3',
  t: '/audio/phonemes/phoneme-t.mp3',
  d: '/audio/phonemes/phoneme-d.mp3',
  c: '/audio/phonemes/phoneme-c.mp3',
  k: '/audio/phonemes/phoneme-k.mp3',
  ck: '/audio/phonemes/phoneme-k.mp3',
  q: '/audio/phonemes/phoneme-q.mp3',
  g: '/audio/phonemes/phoneme-g.mp3',
  j: '/audio/phonemes/phoneme-j.mp3',
  dge: '/audio/phonemes/phoneme-j.mp3',
  x: '/audio/phonemes/phoneme-x.mp3',

  // Digraphs & trigraphs
  sh: '/audio/digraphs/digraph-sh.mp3',
  ch: '/audio/digraphs/digraph-ch.mp3',
  tch: '/audio/digraphs/digraph-ch.mp3',
  th: '/audio/digraphs/digraph-th.mp3',
  thvoiced: '/audio/digraphs/digraph-th-voiced.mp3',
  wh: '/audio/digraphs/digraph-wh.mp3',
  ph: '/audio/phonemes/phoneme-f.mp3',
  ng: '/audio/digraphs/digraph-ng.mp3',
  zh: '/audio/digraphs/digraph-zh.mp3',

  // Short & long vowels + diphthongs + R-controlled
  a: '/audio/vowels/short-a.mp3',
  e: '/audio/vowels/short-e.mp3',
  i: '/audio/vowels/short-i.mp3',
  o: '/audio/vowels/short-o.mp3',
  u: '/audio/vowels/short-u.mp3',
  ae: '/audio/vowels/long-a.mp3',
  ai: '/audio/vowels/long-a.mp3',
  ay: '/audio/vowels/long-a.mp3',
  ee: '/audio/vowels/long-e.mp3',
  ea: '/audio/vowels/long-e.mp3',
  ey: '/audio/vowels/long-e.mp3',
  ie: '/audio/vowels/long-i.mp3',
  igh: '/audio/vowels/long-i.mp3',
  oe: '/audio/vowels/long-o.mp3',
  oa: '/audio/vowels/long-o.mp3',
  owlong: '/audio/vowels/long-o.mp3',
  ue: '/audio/vowels/long-u.mp3',
  oo: '/audio/vowels/oo-long.mp3',
  ooshort: '/audio/vowels/oo-short.mp3',
  oi: '/audio/vowels/oi.mp3',
  oy: '/audio/vowels/oi.mp3',
  ou: '/audio/vowels/ou.mp3',
  ow: '/audio/vowels/ou.mp3',
  ar: '/audio/vowels/ar.mp3',
  or: '/audio/vowels/or.mp3',
  er: '/audio/vowels/er.mp3',
  ir: '/audio/vowels/er.mp3',
  ur: '/audio/vowels/er.mp3',
  air: '/audio/vowels/air.mp3',
  ear: '/audio/vowels/ear.mp3',
};

const PHONEME_ALIAS_TO_CATALOG_KEY: Record<string, string> = {
  c: 'k',
  ck: 'k',
  dge: 'j',
  tch: 'ch',
  ph: 'f',
  ai: 'ae',
  ay: 'ae',
  ea: 'ee',
  ey: 'ee',
  igh: 'ie',
  oa: 'oe',
  owlong: 'oe',
  oy: 'oi',
  ow: 'ou',
  ir: 'er',
  ur: 'er',
};

const BLEND_KEYS = new Set([
  'bl', 'cl', 'fl', 'gl', 'pl', 'sl',
  'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr',
  'ft', 'ld', 'lp', 'mp', 'nd', 'nk', 'nt', 'sk', 'sp', 'st',
]);

export function resolvePhonemeCatalogEntry(rawKey: string): Phoneme44Entry | undefined {
  const clean = rawKey.toLowerCase().replace(/[^a-z]/g, '');
  const normalized = PHONEME_ALIAS_TO_CATALOG_KEY[clean] ?? clean;
  return PHONEMES_44_CATALOG.find((p) => p.key === normalized);
}

function withAccentVariants(basePath: string, accent: EnglishAccent): string[] {
  if (!basePath.startsWith('/audio/')) return [basePath];
  const relative = basePath.slice('/audio/'.length);
  const accentPath = `/audio/${accent}/${relative}`;
  const wavBase = basePath.replace(/\.mp3$/i, '.wav');
  const wavAccent = accentPath.replace(/\.mp3$/i, '.wav');
  return [accentPath, wavAccent, basePath, wavBase];
}

export function getPhonemePrimaryPath(rawKey: string): string {
  const key = rawKey.toLowerCase().replace(/[^a-z]/g, '');
  if (PHONEME_AUDIO_FILE_MAP[key]) {
    return PHONEME_AUDIO_FILE_MAP[key];
  }
  if (BLEND_KEYS.has(key)) {
    return `/audio/blends/blend-${key}.mp3`;
  }
  return `/audio/phonemes/phoneme-${key || 'sound'}.mp3`;
}

export function getPhonemeCandidatePaths(rawKey: string, accent: EnglishAccent): string[] {
  const primary = getPhonemePrimaryPath(rawKey);
  return withAccentVariants(primary, accent);
}

export function getLetterNamePrimaryPath(letter: string): string {
  const clean = letter.toLowerCase().replace(/[^a-z]/g, '').slice(0, 1) || 'a';
  return `/audio/letter-names/letter-${clean}.mp3`;
}

export function getLetterNameCandidatePaths(letter: string, accent: EnglishAccent): string[] {
  return withAccentVariants(getLetterNamePrimaryPath(letter), accent);
}

export function getWordPrimaryPath(word: string): string {
  const clean = word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `/audio/words/word-${clean || 'word'}.mp3`;
}

export function getWordCandidatePaths(word: string, accent: EnglishAccent): string[] {
  return withAccentVariants(getWordPrimaryPath(word), accent);
}

export function getSentencePrimaryPath(id: string): string {
  const clean = id.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return `/audio/sentences/sentence-${clean}.mp3`;
}

export function getSentenceCandidatePaths(id: string, accent: EnglishAccent): string[] {
  return withAccentVariants(getSentencePrimaryPath(id), accent);
}

export function getStoryPrimaryPath(storyId: string): string {
  const clean = storyId.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return `/audio/stories/${clean}.mp3`;
}

export function getStoryCandidatePaths(storyId: string, accent: EnglishAccent): string[] {
  return withAccentVariants(getStoryPrimaryPath(storyId), accent);
}

// Structured inventory across all 8 organized audio folders
export const CORE_AUDIO_ASSET_SLOTS: AudioAssetSlot[] = [
  ...PHONEMES_44_CATALOG.map((p) => ({
    id: `slot-${p.id}`,
    label: `${p.grapheme}${p.diacritic ? ` (${p.diacritic})` : ''} · ${p.ipaUK}`,
    category: p.audioPath.includes('/vowels/')
      ? ('vowels' as const)
      : p.audioPath.includes('/digraphs/')
      ? ('digraphs' as const)
      : ('phonemes' as const),
    path: p.audioPath,
    hint: `Example: ${p.exampleWord} · Say: ${p.correctDemoCue}`,
  })),
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => ({
    id: `slot-letter-name-${ch}`,
    label: `Letter ${ch.toUpperCase()}`,
    category: 'letter-names' as const,
    path: `/audio/letter-names/letter-${ch}.mp3`,
    hint: `Alphabet letter name "${ch.toUpperCase()}" (used only for letter-name contrast)`,
  })),
  ...['bl', 'cl', 'fl', 'st', 'sp', 'nd', 'mp', 'tr'].map((b) => ({
    id: `slot-blend-${b}`,
    label: `Blend ${b}`,
    category: 'blends' as const,
    path: `/audio/blends/blend-${b}.mp3`,
    hint: `Smooth consonant blend /${b}/`,
  })),
  ...['Moon', 'Sun', 'Fish', 'Apple', 'Pig', 'Tiger', 'Cat', 'Dog', 'Kit', 'Kite', 'Boat', 'Tree', 'Rain', 'Book'].map((w) => ({
    id: `slot-word-${w.toLowerCase()}`,
    label: w,
    category: 'words' as const,
    path: getWordPrimaryPath(w),
    hint: `Natural teacher pronunciation of "${w}"`,
  })),
  {
    id: 'slot-sentence-1',
    label: 'Sentence 1 (Sam sat on a mat.)',
    category: 'sentences',
    path: '/audio/sentences/sentence-1.mp3',
    hint: 'Natural sentence reading pace for Stage 3/20',
  },
  ...[1, 2, 3].map((n) => ({
    id: `slot-story-${n}`,
    label: `Story ${n}`,
    category: 'stories' as const,
    path: `/audio/stories/story-${n}.mp3`,
    hint: `Warm storytelling read-aloud for Story ${n}`,
  })),
];
