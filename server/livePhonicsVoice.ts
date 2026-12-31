import { GoogleGenAI, Modality } from '@google/genai';
import { resolvePhonemeCatalogEntry, type EnglishAccent } from '../src/data/audioCatalog.ts';

type ExtractionMode =
  | { mode: 'beforeClosure'; word: string; maxSec?: number }
  | { mode: 'middleH'; word: string; maxSec?: number }
  | { mode: 'wholeWord'; word: string; maxSec?: number }
  | { mode: 'finalBurst'; word: string }
  | { mode: 'tailFricative'; word: string }
  | { mode: 'tailVoiced'; word: string }
  | { mode: 'initialH'; word: string }
  | { mode: 'directClipped'; prompt: string; maxSec: number };

const PHONEME_RECIPES: Record<string, ExtractionMode> = {
  // Short vowels (real-word onset before voiceless closure guarantees accurate vowel quality)
  a: { mode: 'beforeClosure', word: 'apple', maxSec: 0.36 },
  e: { mode: 'beforeClosure', word: 'etch', maxSec: 0.34 },
  i: { mode: 'beforeClosure', word: 'it', maxSec: 0.34 },
  o: { mode: 'beforeClosure', word: 'ox', maxSec: 0.36 },
  u: { mode: 'beforeClosure', word: 'up', maxSec: 0.34 },
  ooshort: { mode: 'middleH', word: 'hook', maxSec: 0.32 },

  // Long vowels, diphthongs & r-controlled vowels
  ae: { mode: 'beforeClosure', word: 'eight', maxSec: 0.42 },
  ee: { mode: 'beforeClosure', word: 'eat', maxSec: 0.40 },
  ie: { mode: 'wholeWord', word: 'eye', maxSec: 0.55 },
  oe: { mode: 'beforeClosure', word: 'oat', maxSec: 0.42 },
  ue: { mode: 'wholeWord', word: 'you', maxSec: 0.55 },
  oo: { mode: 'middleH', word: 'hoot', maxSec: 0.40 },
  oi: { mode: 'beforeClosure', word: 'oil', maxSec: 0.32 },
  ou: { mode: 'beforeClosure', word: 'out', maxSec: 0.42 },
  ar: { mode: 'wholeWord', word: 'are', maxSec: 0.55 },
  or: { mode: 'wholeWord', word: 'or', maxSec: 0.55 },
  er: { mode: 'beforeClosure', word: 'irk', maxSec: 0.42 },
  air: { mode: 'wholeWord', word: 'air', maxSec: 0.55 },
  ear: { mode: 'wholeWord', word: 'ear', maxSec: 0.55 },

  // Unvoiced stops, affricates & clusters (word-final burst eliminates "tuh/puh/kuh" schwa & letter names)
  p: { mode: 'finalBurst', word: 'cup' },
  t: { mode: 'finalBurst', word: 'cat' },
  k: { mode: 'finalBurst', word: 'book' },
  ch: { mode: 'finalBurst', word: 'watch' },
  j: { mode: 'finalBurst', word: 'badge' },
  x: { mode: 'finalBurst', word: 'box' },

  // Unvoiced fricatives & breathy /h/
  f: { mode: 'tailFricative', word: 'off' },
  s: { mode: 'tailFricative', word: 'bus' },
  sh: { mode: 'tailFricative', word: 'fish' },
  th: { mode: 'tailFricative', word: 'math' },
  h: { mode: 'initialH', word: 'hat' },

  // Voiced nasals, liquids & voiced fricatives
  m: { mode: 'tailVoiced', word: 'hum' },
  n: { mode: 'tailVoiced', word: 'sun' },
  ng: { mode: 'tailVoiced', word: 'sing' },
  l: { mode: 'tailVoiced', word: 'bell' },
  v: { mode: 'tailVoiced', word: 'love' },
  z: { mode: 'tailVoiced', word: 'buzz' },
  thvoiced: { mode: 'tailVoiced', word: 'bathe' },
  zh: { mode: 'tailVoiced', word: 'beige' },

  // Voiced stops & glides (strict short-duration direct generation)
  b: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the ultra-short clipped voiced consonant /b/ as at the start of ball, crisp and under 0.3s, never letter name bee.',
    maxSec: 0.32,
  },
  d: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the ultra-short clipped voiced consonant /d/ as at the start of dog, crisp and under 0.3s, never letter name dee.',
    maxSec: 0.32,
  },
  g: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the ultra-short clipped hard consonant /g/ as at the start of goat, crisp and under 0.3s, never letter name jee.',
    maxSec: 0.32,
  },
  r: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the initial English /r/ consonant sound as at the start of rain, never ruh and never letter name ar.',
    maxSec: 0.42,
  },
  w: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the short rounded-lip glide /w/ as at the start of web, under 0.32s, never wuh and never double-u.',
    maxSec: 0.34,
  },
  wh: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the clean /w/ sound as at the start of whale, under 0.34s, zero uh vowel.',
    maxSec: 0.34,
  },
  y: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the short glide /j/ as at the start of yes, under 0.32s, never letter name why.',
    maxSec: 0.34,
  },
  q: {
    mode: 'directClipped',
    prompt: 'Produce ONLY the crisp short /kw/ sound as at the start of quick and queen, under 0.32s, never letter name cue.',
    maxSec: 0.34,
  },
};

const SAMPLE_RATE = 24000;

export function getLiveVoiceForAccent(accent: EnglishAccent): string {
  return accent === 'en-US' ? 'sulafat' : 'en-gb-assistant-1';
}

export function pcmToWavBuffer(
  pcm: Buffer,
  sampleRate = SAMPLE_RATE,
  targetPeak = 18500,
  leadSec = 0.08,
  tailSec = 0.12
): Buffer {
  const sampleCount = Math.floor(pcm.length / 2);
  let peak = 0;
  for (let i = 0; i < sampleCount; i++) {
    const val = Math.abs(pcm.readInt16LE(i * 2));
    if (val > peak) peak = val;
  }

  const gain = peak > 40 ? Math.min(8.0, targetPeak / peak) : 1.0;
  const leadSamples = Math.floor(sampleRate * leadSec);
  const tailSamples = Math.floor(sampleRate * tailSec);
  const totalSamples = leadSamples + sampleCount + tailSamples;
  const dataBytes = totalSamples * 2;
  const out = Buffer.alloc(44 + dataBytes);

  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(36 + dataBytes, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < sampleCount; i++) {
    const scaled = Math.max(-32767, Math.min(32767, Math.round(pcm.readInt16LE(i * 2) * gain)));
    out.writeInt16LE(scaled, 44 + (leadSamples + i) * 2);
  }

  return out;
}

interface FrameStats {
  start: number;
  end: number;
  rms: number;
  zc: number;
}

function getFrames(pcm: Buffer, sr = SAMPLE_RATE, winMs = 10): FrameStats[] {
  const win = Math.floor(sr * (winMs / 1000));
  const n = Math.floor(pcm.length / 2);
  const frames: FrameStats[] = [];
  for (let i = 0; i + win <= n; i += win) {
    let s = 0;
    let zc = 0;
    let prev = 0;
    for (let j = i; j < i + win; j++) {
      const v = pcm.readInt16LE(j * 2);
      s += v * v;
      if (j > i && (v >= 0) !== (prev >= 0)) zc += 1;
      prev = v;
    }
    frames.push({ start: i, end: i + win, rms: Math.sqrt(s / win), zc });
  }
  return frames;
}

function fadeEdge(slice: Buffer, sr = SAMPLE_RATE, msIn = 10, msOut = 28): Buffer {
  const out = Buffer.from(slice);
  const tot = Math.floor(out.length / 2);
  if (tot === 0) return out;
  const fIn = Math.min(Math.floor(tot / 2), Math.floor((sr * msIn) / 1000));
  const fOut = Math.min(Math.floor(tot / 2), Math.floor((sr * msOut) / 1000));
  for (let i = 0; i < fIn; i++) {
    out.writeInt16LE(Math.round(out.readInt16LE(i * 2) * (i / Math.max(1, fIn))), i * 2);
  }
  for (let i = 0; i < fOut; i++) {
    const idx = tot - fOut + i;
    const g = 0.5 * (1 + Math.cos((Math.PI * i) / Math.max(1, fOut)));
    out.writeInt16LE(Math.round(out.readInt16LE(idx * 2) * g), idx * 2);
  }
  return out;
}

function trimSilence(pcm: Buffer, maxSec = 0.65): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;

  let peakIdx = 0;
  let peakRms = 0;
  frames.forEach((f, idx) => {
    if (f.rms > peakRms) {
      peakRms = f.rms;
      peakIdx = idx;
    }
  });

  const thresh = Math.max(160, peakRms * 0.07);
  let first = peakIdx;
  let gap = 0;
  for (let i = peakIdx - 1; i >= 0; i--) {
    if (frames[i].rms < thresh) {
      gap += 1;
      if (gap >= 3) break;
    } else {
      gap = 0;
      first = i;
    }
  }

  let last = peakIdx;
  gap = 0;
  for (let i = peakIdx + 1; i < frames.length; i++) {
    if (frames[i].rms < thresh) {
      gap += 1;
      if (gap >= 6) break;
    } else {
      gap = 0;
      last = i;
    }
  }

  const maxFrames = Math.floor((maxSec * 1000) / 10);
  last = Math.min(last, first + maxFrames);
  return fadeEdge(pcm.subarray(frames[first].start * 2, frames[last].end * 2), SAMPLE_RATE, 8, 28);
}

function extractBeforeClosure(pcm: Buffer, maxSec = 0.42): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;
  const peakRms = Math.max(...frames.map((f) => f.rms), 1);
  const firstFound = frames.findIndex((f) => f.rms > Math.max(250, peakRms * 0.12));
  const first = firstFound >= 0 ? firstFound : 0;
  let end = frames.length - 1;
  let lowRun = 0;
  for (let i = first + 8; i < frames.length; i++) {
    if (frames[i].rms < Math.max(420, peakRms * 0.13)) {
      lowRun += 1;
      if (lowRun >= 2) {
        end = Math.max(first + 6, i - 3);
        break;
      }
    } else {
      lowRun = 0;
    }
  }
  const maxFrames = Math.floor((maxSec * 1000) / 10);
  return fadeEdge(
    pcm.subarray(frames[first].start * 2, frames[Math.min(end, first + maxFrames)].end * 2),
    SAMPLE_RATE,
    8,
    28
  );
}

function extractMiddleH(pcm: Buffer, maxSec = 0.38): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;
  const peakRms = Math.max(...frames.map((f) => f.rms), 1);
  const firstFound = frames.findIndex((f) => f.rms >= Math.max(1100, peakRms * 0.35));
  const first = firstFound >= 0 ? firstFound : 0;
  let end = frames.length - 1;
  let lowRun = 0;
  for (let i = first + 7; i < frames.length; i++) {
    if (frames[i].rms < Math.max(420, peakRms * 0.14)) {
      lowRun += 1;
      if (lowRun >= 2) {
        end = Math.max(first + 6, i - 2);
        break;
      }
    } else {
      lowRun = 0;
    }
  }
  const maxFrames = Math.floor((maxSec * 1000) / 10);
  return fadeEdge(
    pcm.subarray(frames[first].start * 2, frames[Math.min(end, first + maxFrames)].end * 2),
    SAMPLE_RATE,
    18,
    28
  );
}

function extractFinalBurst(pcm: Buffer): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;

  const maxRms = Math.max(...frames.map((f) => f.rms), 1);
  let last = frames.length - 1;
  while (last > 0 && frames[last].rms < Math.max(140, maxRms * 0.05)) last -= 1;

  // Find the burst peak near the end, then walk left to the closure valley
  let burstPeakIdx = last;
  for (let i = last; i >= Math.max(0, last - 22); i--) {
    if (frames[i].rms > frames[burstPeakIdx].rms) {
      burstPeakIdx = i;
    }
  }

  const closureThresh = Math.max(240, maxRms * 0.22);
  let burstStartIdx = 0;
  let minIdx = burstPeakIdx;
  for (let i = burstPeakIdx - 1; i >= 0; i--) {
    if (frames[i].rms < frames[minIdx].rms) {
      minIdx = i;
    }
    if (frames[i].rms < closureThresh) {
      burstStartIdx = Math.max(0, i);
      break;
    }
    if (frames[i].rms > frames[minIdx].rms * 1.9 && frames[minIdx].rms < maxRms * 0.35) {
      burstStartIdx = minIdx;
      break;
    }
  }

  const s = frames[Math.max(0, burstStartIdx)].start;
  const e = frames[Math.min(frames.length - 1, last + 1)].end;
  return fadeEdge(pcm.subarray(s * 2, e * 2), SAMPLE_RATE, 6, 18);
}

function extractTailFricative(pcm: Buffer): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;
  let peakIdx = 0;
  let peakRms = 0;
  frames.forEach((f, idx) => {
    if (f.rms > peakRms) {
      peakRms = f.rms;
      peakIdx = idx;
    }
  });
  let startIdx = Math.min(frames.length - 1, peakIdx + 6);
  for (let i = peakIdx + 3; i < frames.length; i++) {
    if (frames[i].rms < peakRms * 0.28 || frames[i].zc > 50) {
      startIdx = Math.min(frames.length - 1, i + 1);
      break;
    }
  }
  let endIdx = frames.length - 1;
  while (endIdx > startIdx && frames[endIdx].rms < 100) endIdx -= 1;
  return fadeEdge(pcm.subarray(frames[startIdx].start * 2, frames[endIdx].end * 2), SAMPLE_RATE, 10, 26);
}

function extractTailVoiced(pcm: Buffer): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;
  let peakIdx = 0;
  let peakRms = 0;
  frames.forEach((f, idx) => {
    if (f.rms > peakRms) {
      peakRms = f.rms;
      peakIdx = idx;
    }
  });
  let endIdx = frames.length - 1;
  while (endIdx > peakIdx && frames[endIdx].rms < 140) endIdx -= 1;
  let startIdx = Math.min(endIdx - 12, peakIdx + Math.max(8, Math.floor((endIdx - peakIdx) * 0.42)));
  for (let i = peakIdx + 4; i < endIdx - 8; i++) {
    if (frames[i].rms < peakRms * 0.42) {
      startIdx = i + 1;
      break;
    }
  }
  startIdx = Math.max(Math.min(endIdx, peakIdx + 5), Math.min(startIdx, Math.max(0, endIdx - 12)));
  return fadeEdge(pcm.subarray(frames[startIdx].start * 2, frames[endIdx].end * 2), SAMPLE_RATE, 22, 30);
}

function extractInitialH(pcm: Buffer): Buffer {
  const frames = getFrames(pcm);
  if (frames.length === 0) return pcm;
  const peakRms = Math.max(...frames.map((f) => f.rms), 1);
  let first = frames.findIndex((f) => f.rms > 110);
  if (first < 0) first = 0;
  let vowel = frames.findIndex((f, i) => i >= first + 2 && f.rms > peakRms * 0.30);
  if (vowel < 0) vowel = Math.min(frames.length - 1, first + 12);
  const endFrame = Math.max(first + 5, Math.min(frames.length - 1, vowel - 1));
  return fadeEdge(pcm.subarray(frames[first].start * 2, frames[endFrame].end * 2), SAMPLE_RATE, 6, 22);
}

async function synthLiveRawPcm(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  voiceName: string,
  maxRawSec: number,
  minRawSec = 0.2
): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const pcm = await new Promise<Buffer>(async (resolve, reject) => {
        const chunks: Buffer[] = [];
        let session: Awaited<ReturnType<typeof ai.live.connect>> | undefined;
        let settled = false;
        const finish = (err: unknown, buf?: Buffer) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try {
            session?.close();
          } catch {
            // Ignore close errors
          }
          if (err) reject(err);
          else resolve(buf ?? Buffer.alloc(0));
        };

        const timer = setTimeout(() => finish(new Error('Gemini Live timeout')), 9500);
        try {
          session = await ai.live.connect({
            model: 'gemini-4-live',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
              systemInstruction,
            },
            callbacks: {
              onmessage: (msg) => {
                const parts = msg?.serverContent?.modelTurn?.parts || [];
                for (const p of parts) {
                  if (p.inlineData?.data) {
                    chunks.push(Buffer.from(p.inlineData.data, 'base64'));
                  }
                }
                if (msg?.serverContent?.turnComplete) {
                  finish(null, Buffer.concat(chunks));
                }
              },
              onerror: (e) => finish(e),
            },
          });
          session.sendClientContent({
            turns: [{ role: 'user', parts: [{ text: prompt }] }],
            turnComplete: true,
          });
        } catch (err) {
          finish(err);
        }
      });

      const durSec = pcm.length / (SAMPLE_RATE * 2);
      if (durSec >= minRawSec && durSec <= maxRawSec) {
        return pcm;
      }
      lastError = new Error(`Unexpected live audio duration ${durSec.toFixed(2)}s for "${prompt.slice(0, 40)}"`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini Live speech generation failed');
}

export async function generateWavViaLiveApi(
  ai: GoogleGenAI,
  kind: 'phoneme' | 'word' | 'letter-name' | 'sentence',
  key: string,
  accent: EnglishAccent
): Promise<Buffer> {
  const voiceName = getLiveVoiceForAccent(accent);
  const accentLabel = accent === 'en-US' ? 'American' : 'British';

  if (kind === 'phoneme') {
    const clean = key.toLowerCase().replace(/[^a-z]/g, '');
    const entry = resolvePhonemeCatalogEntry(clean);
    const recipeKey = clean === 'q' || clean === 'x' ? clean : entry?.key ?? clean;
    const recipe = PHONEME_RECIPES[recipeKey];

    const wordSys = `You are a warm ${accentLabel} primary-school reading teacher. Speak ONLY the single English word requested once, cleanly and naturally, nothing else.`;
    const directSys = `You are a ${accentLabel} phonics audio synthesizer. Emit ONLY the single isolated English phoneme requested once, lasting under 0.55s. NEVER say full words, greetings, or letter names.`;

    if (recipe) {
      switch (recipe.mode) {
        case 'beforeClosure': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractBeforeClosure(raw, recipe.maxSec), SAMPLE_RATE, 19000);
        }
        case 'middleH': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractMiddleH(raw, recipe.maxSec), SAMPLE_RATE, 19000);
        }
        case 'wholeWord': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(trimSilence(raw, recipe.maxSec ?? 0.55), SAMPLE_RATE, 19000);
        }
        case 'finalBurst': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractFinalBurst(raw), SAMPLE_RATE, 14500);
        }
        case 'tailFricative': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractTailFricative(raw), SAMPLE_RATE, 13500);
        }
        case 'tailVoiced': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractTailVoiced(raw), SAMPLE_RATE, 17500);
        }
        case 'initialH': {
          const raw = await synthLiveRawPcm(ai, recipe.word, wordSys, voiceName, 1.35);
          return pcmToWavBuffer(extractInitialH(raw), SAMPLE_RATE, 12500);
        }
        case 'directClipped': {
          const raw = await synthLiveRawPcm(ai, recipe.prompt, directSys, voiceName, 1.30, 0.12);
          return pcmToWavBuffer(trimSilence(raw, recipe.maxSec), SAMPLE_RATE, 18000);
        }
      }
    }

    // Consonant blend or compound grapheme fallback (e.g., bl, st, tr, nk)
    const prompt = `Produce ONLY the smooth consonant blend /${clean}/ as heard in a word, crisp and under 0.4s, with zero trailing uh vowel.`;
    const raw = await synthLiveRawPcm(ai, prompt, directSys, voiceName, 1.40, 0.12);
    return pcmToWavBuffer(trimSilence(raw, 0.45), SAMPLE_RATE, 18000);
  }

  if (kind === 'letter-name') {
    const letter = key.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1) || 'A';
    const sys = `You are a warm ${accentLabel} primary-school teacher. Speak ONLY the short phrase requested once, nothing else.`;
    const raw = await synthLiveRawPcm(ai, `The letter ${letter}.`, sys, voiceName, 2.2);
    return pcmToWavBuffer(trimSilence(raw, 1.8), SAMPLE_RATE, 19000);
  }

  if (kind === 'word') {
    const safeWord = key.replace(/[^a-zA-Z0-9' -]/g, '').trim();
    const sys = `You are a warm ${accentLabel} primary-school reading teacher. Pronounce ONLY the single word clearly for a young child, once, nothing else.`;
    const raw = await synthLiveRawPcm(ai, safeWord, sys, voiceName, 2.0);
    return pcmToWavBuffer(trimSilence(raw, 1.6), SAMPLE_RATE, 19000);
  }

  const safeSentence = key.replace(/\s+/g, ' ').trim();
  const sys = `You are a warm ${accentLabel} primary-school reading teacher. Read ONLY the exact sentence aloud clearly at a gentle pace for children, nothing else.`;
  const raw = await synthLiveRawPcm(ai, safeSentence, sys, voiceName, 12.0);
  return pcmToWavBuffer(trimSilence(raw, 11.5), SAMPLE_RATE, 19000);
}
