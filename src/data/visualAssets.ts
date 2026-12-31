import winkyMascotImg from '../assets/images/winky_mascot_companion_1797573966070.jpg';
import alphabetForestImg from '../assets/images/adventure_alphabet_forest_1797572552758.jpg';
import soundCastleImg from '../assets/images/adventure_sound_castle_1797572552535.jpg';
import wordBridgeImg from '../assets/images/adventure_word_bridge_1797572553188.jpg';
import readingIslandImg from '../assets/images/adventure_reading_island_1797572553753.jpg';

export const WINKY_MASCOT_IMAGE = winkyMascotImg;
export const MASCOT_OWL_IMAGE = winkyMascotImg;

export interface AdventureWorldMeta {
  id: 'forest' | 'castle' | 'bridge' | 'island';
  name: string;
  stagesRange: string;
  stageStart: number;
  stageEnd: number;
  description: string;
  image: string;
  bgGradient: string;
  borderColor: string;
  accentBg: string;
  accentText: string;
  pathStroke: string;
}

export const ADVENTURE_WORLDS: AdventureWorldMeta[] = [
  {
    id: 'forest',
    name: 'Alphabet Forest',
    stagesRange: 'Stages 1–5',
    stageStart: 1,
    stageEnd: 5,
    description: 'Discover single letter sounds, oral blending, CVC words, sound boxes, and short vowels.',
    image: alphabetForestImg,
    bgGradient: 'from-[#E6FAF7] via-[#F0FDFA] to-[#EDF4FE]',
    borderColor: 'border-[#20BFA9]/50',
    accentBg: 'bg-[#20BFA9]',
    accentText: 'text-[#0F766E]',
    pathStroke: '#20BFA9',
  },
  {
    id: 'castle',
    name: 'Sound Castle',
    stagesRange: 'Stages 6–10',
    stageStart: 6,
    stageEnd: 10,
    description: 'Unlock Silent E magic, beginning & ending blends, digraphs, and tricky trigraphs.',
    image: soundCastleImg,
    bgGradient: 'from-[#F3F0FD] via-[#EEF4FE] to-[#FFF6F4]',
    borderColor: 'border-[#A995EF]/60',
    accentBg: 'bg-[#7D66D9]',
    accentText: 'text-[#5B44B8]',
    pathStroke: '#A995EF',
  },
  {
    id: 'bridge',
    name: 'Word Bridge',
    stagesRange: 'Stages 11–15',
    stageStart: 11,
    stageEnd: 15,
    description: 'Cross syllables, vowel teams, diphthongs, and R-controlled vowel adventures.',
    image: wordBridgeImg,
    bgGradient: 'from-[#FFF9E6] via-[#FFFDF2] to-[#EEF4FE]',
    borderColor: 'border-[#FFD45C]',
    accentBg: 'bg-[#3979E8]',
    accentText: 'text-[#2557B8]',
    pathStroke: '#3979E8',
  },
  {
    id: 'island',
    name: 'Reading Island',
    stagesRange: 'Stages 16–20',
    stageStart: 16,
    stageEnd: 20,
    description: 'Master syllable division, prefixes, suffixes, contractions, and fluent story reading.',
    image: readingIslandImg,
    bgGradient: 'from-[#FFF3F1] via-[#FFF9E6] to-[#E6FAF7]',
    borderColor: 'border-[#FF806F]/60',
    accentBg: 'bg-[#E85D4A]',
    accentText: 'text-[#C23F2D]',
    pathStroke: '#FF806F',
  },
];
