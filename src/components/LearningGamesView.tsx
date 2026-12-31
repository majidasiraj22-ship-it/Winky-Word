import React, { useMemo, useState } from 'react';
import { Volume2, Star, RotateCcw, ArrowLeft, Trophy, Play } from 'lucide-react';
import { CVC_WORDS, STAGE1_LETTERS } from '../data/phonicsData';
import { SYLLABLE_DIVISION_WORDS } from '../data/phase2PhonicsData';
import {
  AudioSpeed,
  playBlendingSequence,
  playPhoneme,
  playSuccessChime,
  playTileTap,
  playTryAgainTone,
  speakInstruction,
  speakWord,
} from '../utils/phonicsAudio';
import { GameKey, PhonicsProgress } from '../utils/progressStore';
import { PhonicsIllustration } from './PhonicsIllustration';

type Difficulty = 'beginner' | 'intermediate' | 'advanced';
type PlayPhase = 'MENU' | 'PLAYING' | 'SUMMARY';

interface LearningGamesViewProps {
  audioSpeed: AudioSpeed;
  progress: PhonicsProgress;
  onGameComplete: (gameId: GameKey, score: number, total: number) => void;
}

const TOTAL_ROUNDS = 6;

const POSITIVE_MESSAGES = [
  'Brilliant job! You got it!',
  'Hooray! Super reading ears!',
  'Awesome work! Keep going!',
  'Gold star! That was spot on!',
];

// Question banks for Games 4-10 across 3 difficulty tiers
const DETECTIVE_BANK: Record<
  Difficulty,
  Array<{ word: string; position: 'beginning' | 'middle' | 'ending'; answer: string; options: string[]; illustrationKey: string }>
> = {
  beginner: [
    { word: 'SUN', position: 'beginning', answer: '/s/', options: ['/s/', '/m/', '/p/'], illustrationKey: 'sun' },
    { word: 'CAT', position: 'middle', answer: '/a/', options: ['/i/', '/a/', '/o/'], illustrationKey: 'cat' },
    { word: 'MAP', position: 'ending', answer: '/p/', options: ['/t/', '/n/', '/p/'], illustrationKey: 'map' },
    { word: 'DOG', position: 'beginning', answer: '/d/', options: ['/b/', '/d/', '/g/'], illustrationKey: 'dog' },
    { word: 'PIN', position: 'middle', answer: '/i/', options: ['/a/', '/e/', '/i/'], illustrationKey: 'pin' },
    { word: 'CUP', position: 'ending', answer: '/p/', options: ['/p/', '/k/', '/t/'], illustrationKey: 'cup' },
  ],
  intermediate: [
    { word: 'SHIP', position: 'beginning', answer: 'sh', options: ['sh', 'ch', 'th'], illustrationKey: 'ship' },
    { word: 'FROG', position: 'beginning', answer: 'fr', options: ['fl', 'fr', 'gr'], illustrationKey: 'frog' },
    { word: 'LAMP', position: 'ending', answer: '-mp', options: ['-nd', '-mp', '-st'], illustrationKey: 'lamp' },
    { word: 'KITE', position: 'middle', answer: 'long /ī/', options: ['short /ɪ/', 'long /ī/', 'short /æ/'], illustrationKey: 'kite' },
    { word: 'RING', position: 'ending', answer: 'ng', options: ['ck', 'ng', 'sh'], illustrationKey: 'ring' },
    { word: 'CAPE', position: 'middle', answer: 'long /ā/', options: ['short /æ/', 'long /ā/', 'short /ɛ/'], illustrationKey: 'cape' },
  ],
  advanced: [
    { word: 'RAIN', position: 'middle', answer: 'ai', options: ['ai', 'ee', 'oa'], illustrationKey: 'rain' },
    { word: 'BIRD', position: 'middle', answer: 'ir', options: ['ar', 'or', 'ir'], illustrationKey: 'bird' },
    { word: 'COIN', position: 'middle', answer: 'oi', options: ['oi', 'ou', 'ar'], illustrationKey: 'coin' },
    { word: 'BOAT', position: 'middle', answer: 'oa', options: ['ea', 'oa', 'ai'], illustrationKey: 'boat' },
    { word: 'CLOUD', position: 'middle', answer: 'ou', options: ['oy', 'ou', 'er'], illustrationKey: 'cloud' },
    { word: 'FORK', position: 'middle', answer: 'or', options: ['or', 'ar', 'ur'], illustrationKey: 'fork' },
  ],
};

const BLEND_BANK: Record<
  Difficulty,
  Array<{ word: string; phonemes: string[]; labels: string[]; options: string[] }>
> = {
  beginner: [
    { word: 'SUN', phonemes: ['s', 'u', 'n'], labels: ['/s/', '/u/', '/n/'], options: ['SUN', 'SAT', 'RUN'] },
    { word: 'CAT', phonemes: ['c', 'a', 't'], labels: ['/k/', '/a/', '/t/'], options: ['MAT', 'CAT', 'CUP'] },
    { word: 'DOG', phonemes: ['d', 'o', 'g'], labels: ['/d/', '/o/', '/g/'], options: ['DIG', 'DOG', 'DOT'] },
    { word: 'PIN', phonemes: ['p', 'i', 'n'], labels: ['/p/', '/i/', '/n/'], options: ['PAN', 'PEN', 'PIN'] },
    { word: 'MAP', phonemes: ['m', 'a', 'p'], labels: ['/m/', '/a/', '/p/'], options: ['MOP', 'MAP', 'MAT'] },
    { word: 'CUP', phonemes: ['c', 'u', 'p'], labels: ['/k/', '/u/', '/p/'], options: ['CAP', 'CUP', 'CUB'] },
  ],
  intermediate: [
    { word: 'SHIP', phonemes: ['sh', 'i', 'p'], labels: ['/sh/', '/i/', '/p/'], options: ['CHIP', 'SHIP', 'SHOP'] },
    { word: 'FROG', phonemes: ['f', 'r', 'o', 'g'], labels: ['/f/', '/r/', '/o/', '/g/'], options: ['FLAG', 'FROG', 'FOG'] },
    { word: 'KITE', phonemes: ['k', 'ie', 't'], labels: ['/k/', '/ī/', '/t/'], options: ['KIT', 'KITE', 'KATE'] },
    { word: 'DUCK', phonemes: ['d', 'u', 'ck'], labels: ['/d/', '/u/', '/k/'], options: ['DECK', 'DUCK', 'DOCK'] },
    { word: 'CLAP', phonemes: ['c', 'l', 'a', 'p'], labels: ['/k/', '/l/', '/a/', '/p/'], options: ['CLAP', 'CLIP', 'FLAP'] },
    { word: 'LIGHT', phonemes: ['l', 'igh', 't'], labels: ['/l/', '/ī/', '/t/'], options: ['LIT', 'LIGHT', 'NIGHT'] },
  ],
  advanced: [
    { word: 'RAIN', phonemes: ['r', 'ai', 'n'], labels: ['/r/', '/ā/', '/n/'], options: ['RAN', 'RAIN', 'TRAIN'] },
    { word: 'BOAT', phonemes: ['b', 'oa', 't'], labels: ['/b/', '/ō/', '/t/'], options: ['BAT', 'BOAT', 'BOOT'] },
    { word: 'COIN', phonemes: ['c', 'oi', 'n'], labels: ['/k/', '/oi/', '/n/'], options: ['CONE', 'COIN', 'CORN'] },
    { word: 'CAR', phonemes: ['c', 'ar'], labels: ['/k/', '/ar/'], options: ['CAR', 'CAT', 'JAR'] },
    { word: 'TREE', phonemes: ['t', 'r', 'ee'], labels: ['/t/', '/r/', '/ē/'], options: ['TRY', 'TREE', 'FREE'] },
    { word: 'BIRD', phonemes: ['b', 'ir', 'd'], labels: ['/b/', '/er/', '/d/'], options: ['BED', 'BIRD', 'BARK'] },
  ],
};

const MISSING_LETTER_BANK: Record<
  Difficulty,
  Array<{ display: string; fullWord: string; answer: string; options: string[]; illustrationKey: string }>
> = {
  beginner: [
    { display: 'C _ T', fullWord: 'CAT', answer: 'A', options: ['A', 'I', 'O'], illustrationKey: 'cat' },
    { display: '_ U N', fullWord: 'SUN', answer: 'S', options: ['M', 'S', 'P'], illustrationKey: 'sun' },
    { display: 'D O _', fullWord: 'DOG', answer: 'G', options: ['T', 'N', 'G'], illustrationKey: 'dog' },
    { display: 'P _ N', fullWord: 'PIN', answer: 'I', options: ['A', 'I', 'U'], illustrationKey: 'pin' },
    { display: 'M _ P', fullWord: 'MAP', answer: 'A', options: ['A', 'E', 'O'], illustrationKey: 'map' },
    { display: 'B _ D', fullWord: 'BED', answer: 'E', options: ['E', 'I', 'U'], illustrationKey: 'bed' },
  ],
  intermediate: [
    { display: '_ _ I P', fullWord: 'SHIP', answer: 'SH', options: ['SH', 'CH', 'TH'], illustrationKey: 'ship' },
    { display: 'K I T _', fullWord: 'KITE', answer: 'E', options: ['E', 'A', 'O'], illustrationKey: 'kite' },
    { display: '_ _ O G', fullWord: 'FROG', answer: 'FR', options: ['FL', 'FR', 'CR'], illustrationKey: 'frog' },
    { display: 'L A _ _', fullWord: 'LAMP', answer: 'MP', options: ['MP', 'ST', 'ND'], illustrationKey: 'lamp' },
    { display: 'D U _ _', fullWord: 'DUCK', answer: 'CK', options: ['CK', 'NG', 'SH'], illustrationKey: 'duck' },
    { display: 'C A P _', fullWord: 'CAPE', answer: 'E', options: ['E', 'I', 'S'], illustrationKey: 'cape' },
  ],
  advanced: [
    { display: 'R _ _ N', fullWord: 'RAIN', answer: 'AI', options: ['AI', 'OA', 'EE'], illustrationKey: 'rain' },
    { display: 'B _ _ T', fullWord: 'BOAT', answer: 'OA', options: ['EA', 'OA', 'AI'], illustrationKey: 'boat' },
    { display: 'C _ _ N', fullWord: 'COIN', answer: 'OI', options: ['OI', 'OU', 'AR'], illustrationKey: 'coin' },
    { display: 'C _ _', fullWord: 'CAR', answer: 'AR', options: ['AR', 'OR', 'ER'], illustrationKey: 'car' },
    { display: 'F _ _ K', fullWord: 'FORK', answer: 'OR', options: ['AR', 'OR', 'UR'], illustrationKey: 'fork' },
    { display: 'T R _ _', fullWord: 'TREE', answer: 'EE', options: ['EE', 'AI', 'OO'], illustrationKey: 'tree' },
  ],
};

const WORD_SORT_BANK: Record<
  Difficulty,
  {
    baskets: [string, string];
    items: Array<{ word: string; bucketIndex: 0 | 1 }>;
  }
> = {
  beginner: {
    baskets: ['Short A (/æ/)', 'Short I (/ɪ/)'],
    items: [
      { word: 'CAT', bucketIndex: 0 },
      { word: 'PIN', bucketIndex: 1 },
      { word: 'MAP', bucketIndex: 0 },
      { word: 'PIG', bucketIndex: 1 },
      { word: 'HAT', bucketIndex: 0 },
      { word: 'SIT', bucketIndex: 1 },
    ],
  },
  intermediate: {
    baskets: ['Short Vowel (CVC)', 'Long Vowel (Silent E)'],
    items: [
      { word: 'KIT', bucketIndex: 0 },
      { word: 'KITE', bucketIndex: 1 },
      { word: 'HOP', bucketIndex: 0 },
      { word: 'HOPE', bucketIndex: 1 },
      { word: 'CAP', bucketIndex: 0 },
      { word: 'CAPE', bucketIndex: 1 },
    ],
  },
  advanced: {
    baskets: ['Vowel Teams (ai, ee, oa)', 'R-Controlled (ar, or, ir)'],
    items: [
      { word: 'RAIN', bucketIndex: 0 },
      { word: 'CAR', bucketIndex: 1 },
      { word: 'BOAT', bucketIndex: 0 },
      { word: 'FORK', bucketIndex: 1 },
      { word: 'TREE', bucketIndex: 0 },
      { word: 'BIRD', bucketIndex: 1 },
    ],
  },
};

const READ_MATCH_BANK: Record<
  Difficulty,
  Array<{ word: string; illustrationKey: string }>
> = {
  beginner: CVC_WORDS.slice(0, 6).map((w) => ({ word: w.word, illustrationKey: w.illustrationKey })),
  intermediate: [
    { word: 'KITE', illustrationKey: 'kite' },
    { word: 'FROG', illustrationKey: 'frog' },
    { word: 'SHIP', illustrationKey: 'ship' },
    { word: 'LAMP', illustrationKey: 'lamp' },
    { word: 'DUCK', illustrationKey: 'duck' },
    { word: 'BRIDGE', illustrationKey: 'bridge' },
  ],
  advanced: [
    { word: 'RAIN', illustrationKey: 'rain' },
    { word: 'BOAT', illustrationKey: 'boat' },
    { word: 'COIN', illustrationKey: 'coin' },
    { word: 'CLOUD', illustrationKey: 'cloud' },
    { word: 'BIRD', illustrationKey: 'bird' },
    { word: 'ROBOT', illustrationKey: 'robot' },
  ],
};

const QUICK_READING_BANK: Record<
  Difficulty,
  Array<{ prompt: string; question: string; options: string[]; answerIndex: number }>
> = {
  beginner: [
    { prompt: 'Pat is a cat on a mat.', question: 'Who is on the mat?', options: ['A cat', 'A frog', 'A duck'], answerIndex: 0 },
    { prompt: 'The big sun is up.', question: 'What is big and up?', options: ['The cup', 'The sun', 'The pin'], answerIndex: 1 },
    { prompt: 'A dog ran to a red cup.', question: 'What did the dog run to?', options: ['A box', 'A bed', 'A red cup'], answerIndex: 2 },
    { prompt: 'Put the map by the bed.', question: 'Where does the map go?', options: ['By the bed', 'In the sun', 'On a hat'], answerIndex: 0 },
    { prompt: 'A tiny bug sat on a leaf.', question: 'Where did the bug sit?', options: ['On a leaf', 'In a net', 'On a dog'], answerIndex: 0 },
    { prompt: 'Look up at the moon.', question: 'What do you look up at?', options: ['The mat', 'The moon', 'The pig'], answerIndex: 1 },
  ],
  intermediate: [
    { prompt: 'Kate wore a blue cape and flew her kite.', question: 'What colour was Kate\'s cape?', options: ['Red', 'Blue', 'Green'], answerIndex: 1 },
    { prompt: 'A green frog sat on a toy ship.', question: 'Where did the frog sit?', options: ['On a toy ship', 'On a desk', 'In a tent'], answerIndex: 0 },
    { prompt: 'At night, a bright lamp lit the dock.', question: 'What lit the dock?', options: ['A star', 'A bright lamp', 'A candle'], answerIndex: 1 },
    { prompt: 'Baby Rabbit packed apples in a basket.', question: 'What did Baby Rabbit pack?', options: ['Apples', 'Coins', 'Rocks'], answerIndex: 0 },
    { prompt: 'A black crab hid under the brick.', question: 'Where did the crab hide?', options: ['Under the brick', 'In a tree', 'On a sled'], answerIndex: 0 },
    { prompt: 'We can clap and grin together.', question: 'What can we do together?', options: ['Clap and grin', 'Sleep', 'Hide'], answerIndex: 0 },
  ],
  advanced: [
    { prompt: 'A boy found a gold coin near his wooden boat.', question: 'What did the boy find?', options: ['A green leaf', 'A gold coin', 'A small fork'], answerIndex: 1 },
    { prompt: 'The cheerful bird perched near a green fern.', question: 'Where did the bird perch?', options: ['Near a fern', 'Inside a car', 'On a cloud'], answerIndex: 0 },
    { prompt: 'She unlocked the door and previewed the book.', question: 'What did she unlock?', options: ['A car', 'The door', 'A picnic basket'], answerIndex: 1 },
    { prompt: 'Sam said, "We\'re eating at sunset!"', question: 'When are they eating?', options: ['At sunset', 'At noon', 'At dawn'], answerIndex: 0 },
    { prompt: 'The tortoise moved slowly across the bridge.', question: 'How did the tortoise move?', options: ['Loudly', 'Quickly', 'Slowly'], answerIndex: 2 },
    { prompt: 'Two friends shared warm muffins and sweet pie.', question: 'How many friends shared?', options: ['One', 'Two', 'Five'], answerIndex: 1 },
  ],
};

export const LearningGamesView: React.FC<LearningGamesViewProps> = ({
  audioSpeed,
  progress,
  onGameComplete,
}) => {
  const [selectedGame, setSelectedGame] = useState<GameKey | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [phase, setPhase] = useState<PlayPhase>('MENU');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [firstTryOnRound, setFirstTryOnRound] = useState(true);
  const [feedback, setFeedback] = useState<{ status: 'idle' | 'correct' | 'retry'; message: string }>({
    status: 'idle',
    message: '',
  });

  // Build-a-word state
  const [builtLetters, setBuiltLetters] = useState<Array<string | null>>([null, null, null]);
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);

  // Round datasets for Games 1–3
  const listenItems = useMemo(() => STAGE1_LETTERS.slice(0, TOTAL_ROUNDS), []);
  const matchItems = useMemo(() => CVC_WORDS.slice(0, TOTAL_ROUNDS), []);
  const buildItems = useMemo(() => CVC_WORDS.slice(1, 1 + TOTAL_ROUNDS), []);

  const startGame = (gameId: GameKey) => {
    setSelectedGame(gameId);
    setPhase('PLAYING');
    setRound(0);
    setScore(0);
    setFirstTryOnRound(true);
    setFeedback({ status: 'idle', message: '' });
    setBuiltLetters([null, null, null]);
    setUsedTileIndices([]);

    if (gameId === 'listenIdentify') {
      playPhoneme(listenItems[0].phonemeKey, audioSpeed);
    } else if (gameId === 'buildWord') {
      speakWord(buildItems[0].word, audioSpeed);
    } else if (gameId === 'soundDetective') {
      speakWord(DETECTIVE_BANK[difficulty][0].word, audioSpeed);
    } else if (gameId === 'blendSounds') {
      const first = BLEND_BANK[difficulty][0];
      playBlendingSequence(first.phonemes, '', {}, audioSpeed);
    }
  };

  const advanceRound = (gameId: GameKey, nextScore: number) => {
    if (round + 1 >= TOTAL_ROUNDS) {
      setPhase('SUMMARY');
      onGameComplete(gameId, nextScore, TOTAL_ROUNDS);
      return;
    }
    const nextRound = round + 1;
    setRound(nextRound);
    setFirstTryOnRound(true);
    setFeedback({ status: 'idle', message: '' });
    setBuiltLetters([null, null, null]);
    setUsedTileIndices([]);

    if (gameId === 'listenIdentify') {
      playPhoneme(listenItems[nextRound].phonemeKey, audioSpeed);
    } else if (gameId === 'buildWord') {
      speakWord(buildItems[nextRound].word, audioSpeed);
    } else if (gameId === 'soundDetective') {
      speakWord(DETECTIVE_BANK[difficulty][nextRound].word, audioSpeed);
    } else if (gameId === 'blendSounds') {
      const item = BLEND_BANK[difficulty][nextRound];
      playBlendingSequence(item.phonemes, '', {}, audioSpeed);
    }
  };

  const handleCorrectChoice = (gameId: GameKey, message: string) => {
    playSuccessChime();
    const nextScore = firstTryOnRound ? score + 1 : score;
    setScore(nextScore);
    setFeedback({ status: 'correct', message });
    setTimeout(() => advanceRound(gameId, nextScore), 1150);
  };

  const handleRetryChoice = (message: string) => {
    playTryAgainTone();
    setFirstTryOnRound(false);
    setFeedback({ status: 'retry', message });
  };

  // Options for Games 1, 2, 3, 8
  const listenOptions = useMemo(() => {
    const target = listenItems[round % listenItems.length];
    const distractors = STAGE1_LETTERS.filter((l) => l.id !== target.id);
    const picked = [
      target,
      distractors[(round * 2) % distractors.length],
      distractors[(round * 2 + 3) % distractors.length],
      distractors[(round * 2 + 5) % distractors.length],
    ];
    const shift = round % 4;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [listenItems, round]);

  const matchOptions = useMemo(() => {
    const target = matchItems[round % matchItems.length];
    const distractors = CVC_WORDS.filter((w) => w.id !== target.id);
    const picked = [
      target,
      distractors[(round * 2) % distractors.length],
      distractors[(round * 2 + 4) % distractors.length],
      distractors[(round * 2 + 7) % distractors.length],
    ];
    const shift = (round + 1) % 4;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [matchItems, round]);

  const readMatchList = READ_MATCH_BANK[difficulty];
  const readMatchOptions = useMemo(() => {
    const target = readMatchList[round % readMatchList.length];
    const distractors = readMatchList.filter((w) => w.word !== target.word);
    const picked = [
      target,
      distractors[round % distractors.length],
      distractors[(round + 1) % distractors.length],
      distractors[(round + 2) % distractors.length],
    ];
    const shift = (round + 2) % 4;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [readMatchList, round]);

  const currentBuildTarget = buildItems[round % buildItems.length];
  const scrambledTiles = useMemo(() => {
    const extras = ['B', 'M', 'S', 'T', 'R', 'P'].filter(
      (c) => !currentBuildTarget.letters.includes(c)
    );
    const pool = [...currentBuildTarget.letters, extras[round % extras.length]];
    return [...pool].sort(
      (a, b) => ((a.charCodeAt(0) + round * 3) % 5) - ((b.charCodeAt(0) + round * 3) % 5)
    );
  }, [currentBuildTarget, round]);

  const handleBuildTileClick = (letter: string, tileIdx: number) => {
    if (feedback.status === 'correct' || usedTileIndices.includes(tileIdx)) return;
    const nextSlot = builtLetters.findIndex((s) => s === null);
    if (nextSlot === -1) return;

    playTileTap();
    playPhoneme(letter.toLowerCase(), audioSpeed);

    const nextBuilt = [...builtLetters];
    nextBuilt[nextSlot] = letter;
    setBuiltLetters(nextBuilt);
    setUsedTileIndices([...usedTileIndices, tileIdx]);

    if (nextBuilt.every((s) => s !== null)) {
      const spelled = nextBuilt.join('');
      if (spelled === currentBuildTarget.word) {
        speakWord(currentBuildTarget.word, audioSpeed);
        handleCorrectChoice(
          'buildWord',
          `${POSITIVE_MESSAGES[round % POSITIVE_MESSAGES.length]} You built ${currentBuildTarget.word}!`
        );
      } else {
        handleRetryChoice(
          `You spelled "${spelled}". Tap Clear Letters to try ${currentBuildTarget.word} again!`
        );
      }
    }
  };

  const gamesCatalog: Array<{
    id: GameKey;
    title: string;
    subtitle: string;
    description: string;
    cardStyle: string;
    btnStyle: string;
    emojiTag: string;
  }> = [
    {
      id: 'listenIdentify',
      title: '1. Listen and Identify',
      subtitle: 'Stage 1 · Letter Sounds',
      description: 'Hear a pure letter phoneme and tap the matching letter card.',
      cardStyle: 'from-[#ECFDF5] via-[#F0FDFA] to-white border-[#5EEAD4]',
      btnStyle: 'bg-[#0D9488] hover:bg-[#0F766E] border-b-[#115E59]',
      emojiTag: 'Aa',
    },
    {
      id: 'matchPicture',
      title: '2. Match the Picture',
      subtitle: 'Stage 3 · CVC Words',
      description: 'Read a CVC word aloud and choose the matching picture illustration.',
      cardStyle: 'from-[#EFF6FF] via-[#E0F2FE] to-white border-[#7DD3FC]',
      btnStyle: 'bg-[#0284C7] hover:bg-[#0369A1] border-b-[#075985]',
      emojiTag: 'Cat',
    },
    {
      id: 'buildWord',
      title: '3. Build a Word',
      subtitle: 'Stage 4 · Word Building',
      description: 'Arrange the scrambled letter tiles in order to spell the pictured word.',
      cardStyle: 'from-[#FFFBEB] via-[#FEF3C7]/60 to-white border-[#FCD34D]',
      btnStyle: 'bg-[#F59E0B] hover:bg-[#D97706] border-b-[#B45309]',
      emojiTag: 'S+U+N',
    },
    {
      id: 'soundDetective',
      title: '4. Sound Detective',
      subtitle: 'Beginning, Middle & Ending',
      description: 'Listen carefully and identify the target beginning, middle, or ending sound.',
      cardStyle: 'from-[#F5F3FF] via-[#EDE9FE]/60 to-white border-[#C4B5FD]',
      btnStyle: 'bg-[#7C3AED] hover:bg-[#6D28D9] border-b-[#5B21B6]',
      emojiTag: '/sh/',
    },
    {
      id: 'blendSounds',
      title: '5. Blend the Sounds',
      subtitle: 'Auditory Blending',
      description: 'Hear individual sounds played in sequence and pick the complete blended word.',
      cardStyle: 'from-[#FFF1F2] via-[#FFE4E6]/60 to-white border-[#FDA4AF]',
      btnStyle: 'bg-[#E11D48] hover:bg-[#BE123C] border-b-[#9F1239]',
      emojiTag: 'Blend',
    },
    {
      id: 'missingLetter',
      title: '6. Missing Letter',
      subtitle: 'Spelling Patterns',
      description: 'Fill in the missing letter, blend, or vowel team to complete the word.',
      cardStyle: 'from-[#E0F2FE] via-[#F0FDFA] to-white border-[#7DD3FC]',
      btnStyle: 'bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[#1E40AF]',
      emojiTag: 'C_T',
    },
    {
      id: 'wordSorting',
      title: '7. Word Sorting',
      subtitle: 'Vowels & Patterns',
      description: 'Sort each word into the matching vowel sound or phonics pattern basket.',
      cardStyle: 'from-[#FFFBEB] via-[#FDF2F8] to-white border-[#F9A8D4]',
      btnStyle: 'bg-[#DB2777] hover:bg-[#BE185D] border-b-[#9D174D]',
      emojiTag: 'Sort',
    },
    {
      id: 'readMatch',
      title: '8. Read and Match',
      subtitle: 'Leveled Decoding',
      description: 'Read words from your chosen difficulty level and select the matching picture.',
      cardStyle: 'from-[#F5F3FF] via-[#E0F2FE] to-white border-[#C4B5FD]',
      btnStyle: 'bg-[#7C3AED] hover:bg-[#6D28D9] border-b-[#5B21B6]',
      emojiTag: 'Pic',
    },
    {
      id: 'syllableChallenge',
      title: '9. Syllable Challenge',
      subtitle: 'Stage 16 · Syllable Division',
      description: 'Divide multi-syllable words like sunset, rabbit, and napkin at the right spot.',
      cardStyle: 'from-[#ECFDF5] via-[#FEF9C3]/50 to-white border-[#5EEAD4]',
      btnStyle: 'bg-[#0D9488] hover:bg-[#0F766E] border-b-[#115E59]',
      emojiTag: 'Sun|set',
    },
    {
      id: 'quickReading',
      title: '10. Quick Reading Challenge',
      subtitle: 'Stage 20 · Fluency & Meaning',
      description: 'Read familiar sentences smoothly and answer quick comprehension checks.',
      cardStyle: 'from-[#EFF6FF] via-[#FFF1F2]/60 to-white border-[#93C5FD]',
      btnStyle: 'bg-[#0284C7] hover:bg-[#0369A1] border-b-[#075985]',
      emojiTag: 'Story',
    },
  ];

  // Game Hub Menu
  if (!selectedGame || phase === 'MENU') {
    return (
      <div className="space-y-8">
        <section className="rounded-[2rem] border-2 border-[#FFD45C] bg-gradient-to-r from-[#FFF9E6] via-[#FFFDF2] to-[#E6FAF7] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#9A6B04]">
              Winkey Words Games Arcade · 10 Interactive Phonics Games
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
              Play Phonics Games with Winky!
            </h1>
            <p className="text-sm sm:text-base text-[#334155]">
              Pick your skill level and tap any colourful game card below. Every round cheers you on with helpful audio hints!
            </p>
          </div>

          {/* Difficulty Selector */}
          <div
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white/95 border-2 border-[#FDE68A] self-start shadow-2xs"
            role="group"
            aria-label="Game difficulty level"
          >
            {(
              [
                { id: 'beginner', label: 'Beginner (1–5)' },
                { id: 'intermediate', label: 'Intermediate (6–12)' },
                { id: 'advanced', label: 'Advanced (13–20)' },
              ] as const
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setDifficulty(lvl.id)}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  difficulty === lvl.id
                    ? 'bg-[#F59E0B] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {gamesCatalog.map((game) => {
            const stat = progress.gameScores[game.id];
            return (
              <div
                key={game.id}
                className={`rounded-3xl border-2 bg-gradient-to-b p-5 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-150 ${game.cardStyle}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-xl bg-white border border-black/10 font-display text-xs font-extrabold text-[#0F172A] shadow-2xs">
                      {game.emojiTag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#B45309] bg-white px-2.5 py-1 rounded-xl border border-[#FDE68A] tabular-nums">
                      <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
                      {stat.stars}
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                      {game.subtitle}
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-[#0F172A] mt-0.5">
                      {game.title}
                    </h2>
                    <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">{game.description}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-black/5">
                  <p className="text-xs font-bold text-[#64748B] tabular-nums">
                    Best: {stat.best} / {TOTAL_ROUNDS} · Played {stat.played}x
                  </p>
                  <button
                    type="button"
                    onClick={() => startGame(game.id)}
                    className={`btn-tactile w-full min-h-[48px] px-4 py-2.5 rounded-2xl border-b-4 text-white font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${game.btnStyle}`}
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Play Game</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Summary Modal
  if (phase === 'SUMMARY') {
    const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto rounded-[2rem] border-2 border-[#FCD34D] bg-gradient-to-b from-[#FFFBEB] via-white to-[#F0FDFA] p-8 sm:p-10 text-center space-y-6 shadow-md animate-tile-pop">
        <div className="w-24 h-24 rounded-3xl bg-[#FEF3C7] border-2 border-[#F59E0B] text-[#B45309] mx-auto flex items-center justify-center shadow-sm animate-star-pop">
          <Trophy className="w-12 h-12" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0D9488]">
            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level Complete
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Way to Go, Reader!
          </h2>
          <p className="text-base text-[#475569]">
            You solved <strong className="text-[#0F172A] tabular-nums">{score}</strong> out of{' '}
            <strong className="text-[#0F172A] tabular-nums">{TOTAL_ROUNDS}</strong> rounds on your first try!
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 py-2" aria-label={`Earned ${earnedStars} stars`}>
          {[1, 2, 3].map((starIdx) => (
            <Star
              key={starIdx}
              className={`w-12 h-12 ${
                starIdx <= earnedStars
                  ? 'fill-[#FACC15] text-[#D97706] animate-star-pop'
                  : 'text-[#CBD5E1]'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => startGame(selectedGame)}
            className="btn-tactile min-h-[50px] px-7 py-3 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] border-b-4 border-b-[#115E59] text-white font-display font-extrabold text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase('MENU');
              setSelectedGame(null);
            }}
            className="btn-tactile min-h-[50px] px-7 py-3 rounded-2xl bg-white hover:bg-[#F1F5F9] border-2 border-[#CBD5E1] text-[#0F172A] font-display font-bold text-base cursor-pointer"
          >
            All 10 Games
          </button>
        </div>
      </div>
    );
  }

  // Active Gameplay Stage
  return (
    <div className="max-w-3xl mx-auto rounded-[2rem] border-2 border-[#7DD3FC] bg-gradient-to-b from-[#F0FDFA] via-white to-white p-6 sm:p-8 shadow-md space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <button
          type="button"
          onClick={() => {
            setPhase('MENU');
            setSelectedGame(null);
          }}
          className="btn-tactile min-h-[42px] px-4 py-2 rounded-2xl border border-[#CBD5E1] bg-white text-sm font-bold text-[#334155] hover:bg-[#F1F5F9] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All Games</span>
        </button>

        {/* Visual 6-Step Round Meter */}
        <div className="flex items-center gap-1.5" aria-label={`Round ${round + 1} of ${TOTAL_ROUNDS}`}>
          {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => (
            <span
              key={idx}
              className={`h-3 rounded-full transition-all duration-300 ${
                idx < round
                  ? 'w-5 bg-[#22C55E]'
                  : idx === round
                  ? 'w-7 bg-[#0D9488]'
                  : 'w-3 bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>

        <div className="inline-flex items-center gap-2 bg-[#FFFBEB] border border-[#FCD34D] px-3.5 py-1.5 rounded-2xl text-sm font-extrabold text-[#B45309] tabular-nums">
          <Star className="w-4 h-4 fill-[#FACC15] text-[#D97706]" aria-hidden="true" />
          <span>Score: {score}</span>
        </div>
      </div>

      {/* GAME 1: LISTEN AND IDENTIFY */}
      {selectedGame === 'listenIdentify' && (
        <div className="space-y-6 text-center">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Listen to the sound and tap the matching letter
          </h2>
          <button
            type="button"
            onClick={() => playPhoneme(listenItems[round].phonemeKey, audioSpeed)}
            className="min-h-[56px] px-8 py-3.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-lg inline-flex items-center gap-3 cursor-pointer"
          >
            <Volume2 className="w-6 h-6" aria-hidden="true" />
            <span>Hear Sound</span>
          </button>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {listenOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (feedback.status === 'correct') return;
                  const target = listenItems[round];
                  if (opt.id === target.id) {
                    handleCorrectChoice(
                      'listenIdentify',
                      `${POSITIVE_MESSAGES[round % POSITIVE_MESSAGES.length]} ${target.uppercase} makes ${target.phoneme}!`
                    );
                  } else {
                    handleRetryChoice('Not quite! Tap Hear Sound again and listen closely.');
                  }
                }}
                className="min-h-[120px] rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] hover:bg-white cursor-pointer flex flex-col items-center justify-center gap-1"
              >
                <span className="font-display text-5xl font-extrabold text-[#0F172A]">
                  {opt.uppercase}
                </span>
                <span className="font-display text-2xl font-bold text-[#0D9488]">
                  {opt.lowercase}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GAME 2: MATCH THE PICTURE */}
      {selectedGame === 'matchPicture' && (
        <div className="space-y-6 text-center">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Read the word and tap the matching picture
          </h2>
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-[#E0F2FE] border border-[#7DD3FC] px-8 py-5">
            <span className="font-display text-5xl font-extrabold text-[#0F172A]">
              {matchItems[round].word}
            </span>
            <button
              type="button"
              onClick={() => speakWord(matchItems[round].word, audioSpeed)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-[#0369A1] font-semibold text-sm inline-flex items-center gap-2 border border-[#7DD3FC] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Hear Word</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {matchOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (feedback.status === 'correct') return;
                  const target = matchItems[round];
                  if (opt.id === target.id) {
                    speakWord(target.word, audioSpeed);
                    handleCorrectChoice('matchPicture', `Awesome! That picture is ${target.word}!`);
                  } else {
                    handleRetryChoice(`Good try! Sound out "${target.word}" and pick another picture.`);
                  }
                }}
                className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0EA5E9] p-3 cursor-pointer"
              >
                <div className="aspect-square rounded-xl overflow-hidden border border-[#E2E8F0]">
                  <PhonicsIllustration illustrationKey={opt.illustrationKey} label={opt.word} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GAME 3: BUILD A WORD */}
      {selectedGame === 'buildWord' && (
        <div className="space-y-6 text-center">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Arrange the letters to build this word
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 border-[#E2E8F0]">
              <PhonicsIllustration
                illustrationKey={currentBuildTarget.illustrationKey}
                label={currentBuildTarget.word}
              />
            </div>
            <button
              type="button"
              onClick={() => speakWord(currentBuildTarget.word, audioSpeed)}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#7C3AED] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>Hear Word</span>
            </button>
          </div>
          <div className="flex items-center justify-center gap-3">
            {builtLetters.map((slot, idx) => (
              <div
                key={idx}
                className={`w-20 h-24 rounded-2xl border-2 flex items-center justify-center font-display text-4xl font-extrabold ${
                  slot
                    ? 'bg-[#CCFBF1] border-[#0D9488] text-[#0F172A]'
                    : 'bg-[#F8FAFC] border-dashed border-[#94A3B8] text-[#94A3B8]'
                }`}
              >
                {slot || idx + 1}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {scrambledTiles.map((ch, idx) => {
              const used = usedTileIndices.includes(idx);
              return (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => handleBuildTileClick(ch, idx)}
                  className={`w-16 h-16 rounded-2xl font-display text-3xl font-extrabold border-2 cursor-pointer ${
                    used
                      ? 'bg-[#F1F5F9] border-[#E2E8F0] text-[#CBD5E1] cursor-not-allowed'
                      : 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setBuiltLetters([null, null, null]);
              setUsedTileIndices([]);
              setFeedback({ status: 'idle', message: '' });
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#475569] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear Letters</span>
          </button>
        </div>
      )}

      {/* GAME 4: SOUND DETECTIVE */}
      {selectedGame === 'soundDetective' && (() => {
        const q = DETECTIVE_BANK[difficulty][round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Sound Detective: Find the <span className="text-[#0D9488]">{q.position}</span> sound
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
              <div className="w-32 h-32 rounded-2xl overflow-hidden border border-[#E2E8F0]">
                <PhonicsIllustration illustrationKey={q.illustrationKey} label={q.word} />
              </div>
              <button
                type="button"
                onClick={() => speakWord(q.word, audioSpeed)}
                className="min-h-[52px] px-6 py-3 rounded-xl bg-[#0D9488] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>Hear Word: {q.word}</span>
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (opt === q.answer) {
                      handleCorrectChoice(
                        'soundDetective',
                        `Detective win! The ${q.position} sound in ${q.word} is ${q.answer}.`
                      );
                    } else {
                      handleRetryChoice(`Listen to the ${q.position} of ${q.word} again!`);
                    }
                  }}
                  className="min-w-[110px] min-h-[64px] px-6 py-3 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] font-display text-2xl font-extrabold text-[#0F172A] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 5: BLEND THE SOUNDS */}
      {selectedGame === 'blendSounds' && (() => {
        const q = BLEND_BANK[difficulty][round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Listen to the separate sounds and pick the whole word
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {q.labels.map((lbl, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-xl bg-[#E0F2FE] border border-[#7DD3FC] font-display text-2xl font-bold text-[#0369A1]"
                >
                  {lbl}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => playBlendingSequence(q.phonemes, '', {}, audioSpeed)}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-[#0D9488] text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>Play Clue Sounds</span>
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (opt === q.word) {
                      speakWord(q.word, audioSpeed);
                      handleCorrectChoice('blendSounds', `Yes! Those sounds blend into ${q.word}!`);
                    } else {
                      handleRetryChoice('Listen to the clue sounds once more and blend carefully.');
                    }
                  }}
                  className="min-h-[68px] rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] font-display text-3xl font-extrabold text-[#0F172A] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 6: MISSING LETTER */}
      {selectedGame === 'missingLetter' && (() => {
        const q = MISSING_LETTER_BANK[difficulty][round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Pick the missing letter or pattern to complete the word
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <div className="w-32 h-32 rounded-2xl overflow-hidden border border-[#E2E8F0]">
                <PhonicsIllustration illustrationKey={q.illustrationKey} label={q.fullWord} />
              </div>
              <div className="space-y-3">
                <p className="font-display text-5xl font-extrabold tracking-widest text-[#0F172A]">
                  {q.display}
                </p>
                <button
                  type="button"
                  onClick={() => speakWord(q.fullWord, audioSpeed)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#E0F2FE] text-[#0369A1] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Hear Word</span>
                </button>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (opt === q.answer) {
                      speakWord(q.fullWord, audioSpeed);
                      handleCorrectChoice('missingLetter', `Complete! ${q.fullWord} uses ${q.answer}.`);
                    } else {
                      handleRetryChoice(`Tap Hear Word and listen to the missing sound in ${q.fullWord}.`);
                    }
                  }}
                  className="min-w-[100px] min-h-[64px] px-6 py-3 rounded-2xl border-2 border-[#E2E8F0] bg-[#FEF3C7] hover:border-[#F59E0B] font-display text-3xl font-extrabold text-[#92400E] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 7: WORD SORTING */}
      {selectedGame === 'wordSorting' && (() => {
        const bank = WORD_SORT_BANK[difficulty];
        const currentItem = bank.items[round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Sort this word into the right phonics basket
            </h2>
            <div className="inline-flex flex-col items-center gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-10 py-6">
              <span className="font-display text-5xl font-extrabold text-[#0F172A]">
                {currentItem.word}
              </span>
              <button
                type="button"
                onClick={() => speakWord(currentItem.word, audioSpeed)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F766E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Hear Word</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {bank.baskets.map((basketLabel, bIdx) => (
                <button
                  key={basketLabel}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (bIdx === currentItem.bucketIndex) {
                      handleCorrectChoice(
                        'wordSorting',
                        `Sorted! "${currentItem.word}" belongs in ${basketLabel}.`
                      );
                    } else {
                      handleRetryChoice(`Check the vowel pattern in ${currentItem.word} and try the other basket!`);
                    }
                  }}
                  className="min-h-[84px] rounded-2xl border-2 border-[#CBD5E1] bg-white hover:border-[#0D9488] p-5 font-display text-xl font-bold text-[#0F172A] cursor-pointer"
                >
                  {basketLabel}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 8: READ AND MATCH */}
      {selectedGame === 'readMatch' && (() => {
        const target = readMatchList[round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Read the word and tap the picture that matches
            </h2>
            <div className="inline-flex items-center gap-4 rounded-2xl bg-[#F3E8FF] border border-[#D8B4FE] px-8 py-5">
              <span className="font-display text-5xl font-extrabold text-[#6D28D9]">
                {target.word}
              </span>
              <button
                type="button"
                onClick={() => speakWord(target.word, audioSpeed)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white text-[#6D28D9] text-sm font-semibold border border-[#D8B4FE] cursor-pointer"
              >
                Hint
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {readMatchOptions.map((opt) => (
                <button
                  key={opt.word}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (opt.word === target.word) {
                      speakWord(target.word, audioSpeed);
                      handleCorrectChoice('readMatch', `Super reading! That is ${target.word}!`);
                    } else {
                      handleRetryChoice(`Sound out "${target.word}" carefully and pick another picture.`);
                    }
                  }}
                  className="rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#7C3AED] p-3 cursor-pointer"
                >
                  <div className="aspect-square rounded-xl overflow-hidden border border-[#E2E8F0]">
                    <PhonicsIllustration illustrationKey={opt.illustrationKey} label={opt.word} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 9: SYLLABLE CHALLENGE */}
      {selectedGame === 'syllableChallenge' && (() => {
        const current = SYLLABLE_DIVISION_WORDS[round % SYLLABLE_DIVISION_WORDS.length];
        const correctSplit = current.syllables.join(' | ');
        const letters = current.word;
        const wrong1 = `${letters.slice(0, 2)} | ${letters.slice(2)}`;
        const wrong2 = `${letters.slice(0, 4)} | ${letters.slice(4)}`;
        const rawOpts = [correctSplit, wrong1 === correctSplit ? `${letters.slice(0, 1)} | ${letters.slice(1)}` : wrong1, wrong2 === correctSplit ? `${letters.slice(0, 5)} | ${letters.slice(5)}` : wrong2];
        const shift = round % 3;
        const opts = [...rawOpts.slice(shift), ...rawOpts.slice(0, shift)];

        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Syllable Challenge: Divide this word into 2 syllables
            </h2>
            <div className="inline-flex items-center gap-4 rounded-2xl bg-[#CCFBF1] border border-[#99F6E4] px-8 py-5">
              <span className="font-display text-5xl font-extrabold text-[#0F766E]">
                {current.word}
              </span>
              <button
                type="button"
                onClick={() => speakWord(current.word, audioSpeed)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white text-[#0F766E] text-sm font-semibold border border-[#99F6E4] cursor-pointer"
              >
                Hear
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {opts.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (opt === correctSplit) {
                      speakWord(current.word, audioSpeed);
                      handleCorrectChoice('syllableChallenge', `Spot on! ${correctSplit} splits cleanly!`);
                    } else {
                      handleRetryChoice('Split between the two middle consonants (VC/CV)!');
                    }
                  }}
                  className="min-h-[68px] rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] font-display text-2xl font-extrabold text-[#0F172A] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* GAME 10: QUICK READING CHALLENGE */}
      {selectedGame === 'quickReading' && (() => {
        const q = QUICK_READING_BANK[difficulty][round % TOTAL_ROUNDS];
        return (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Quick Reading Challenge
            </h2>
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-3">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {q.prompt}
              </p>
              <button
                type="button"
                onClick={() => speakInstruction(q.prompt, audioSpeed)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0284C7] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Read Sentence Aloud</span>
              </button>
            </div>
            <p className="text-lg font-bold text-[#0F172A]">{q.question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {q.options.map((opt, oIdx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (feedback.status === 'correct') return;
                    if (oIdx === q.answerIndex) {
                      handleCorrectChoice('quickReading', 'Great reading and comprehension!');
                    } else {
                      handleRetryChoice('Read the sentence one more time to check your answer.');
                    }
                  }}
                  className="min-h-[60px] px-4 py-3 rounded-2xl border-2 border-[#E2E8F0] bg-white hover:border-[#0EA5E9] font-bold text-base text-[#0F172A] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Immediate Cheerful / Gentle Feedback */}
      {feedback.status !== 'idle' && (
        <div
          role="status"
          className={`rounded-2xl px-6 py-4 text-base font-extrabold text-center shadow-xs ${
            feedback.status === 'correct'
              ? 'bg-[#DCFCE7] text-[#166534] border-2 border-[#4ADE80] animate-tile-pop'
              : 'bg-[#FEF3C7] text-[#92400E] border-2 border-[#FCD34D]'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
};
