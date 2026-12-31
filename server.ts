import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { resolvePhonemeCatalogEntry, type EnglishAccent } from './src/data/audioCatalog.ts';
import { generateWavViaLiveApi } from './server/livePhonicsVoice.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated module-scope client for Gemini Speech Generation (v1beta required for Gemini 3.8 TTS)
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory + local disk cache so every generated phoneme/word WAV is served instantly on repeat plays
const memoryWavCache = new Map<string, Buffer>();
const diskCacheDir = path.resolve(__dirname, '.tts-cache');
if (!fs.existsSync(diskCacheDir)) {
  try {
    fs.mkdirSync(diskCacheDir, { recursive: true });
  } catch {
    // Fallback to in-memory cache only if filesystem is read-only
  }
}

const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-lite-tts' as const;
const API_KEY_FINGERPRINT = process.env.GEMINI_API_KEY
  ? crypto.createHash('sha256').update(process.env.GEMINI_API_KEY).digest('hex').slice(0, 12)
  : 'none';
const QUOTA_STATE_PATH = path.join(diskCacheDir, '.quota-state.json');

interface TtsPayload {
  kind: 'phoneme' | 'word' | 'letter-name' | 'sentence';
  key: string;
  accent: EnglishAccent;
}

function loadPersistedQuotaCooldown(): number {
  try {
    if (!fs.existsSync(QUOTA_STATE_PATH)) return 0;
    const raw = JSON.parse(fs.readFileSync(QUOTA_STATE_PATH, 'utf8')) as {
      keyFingerprint?: string;
      cooldownUntil?: number;
    };
    if (raw.keyFingerprint === API_KEY_FINGERPRINT && typeof raw.cooldownUntil === 'number') {
      return raw.cooldownUntil > Date.now() ? raw.cooldownUntil : 0;
    }
  } catch {
    // Ignore read error
  }
  return 0;
}

function savePersistedQuotaCooldown(until: number): void {
  try {
    fs.writeFileSync(
      QUOTA_STATE_PATH,
      JSON.stringify({ keyFingerprint: API_KEY_FINGERPRINT, cooldownUntil: until }),
      'utf8'
    );
  } catch {
    // Ignore write error
  }
}

let quotaCooldownUntil = loadPersistedQuotaCooldown();

/**
 * Ensures short stop-consonant WAV clips (e.g. /t/, /p/, /k/) have clean silence lead-in/tail
 * and audible amplitude so browser <audio> elements never clip the initial transient burst.
 */
function ensureAudibleWav(wavBuffer: Buffer): Buffer {
  try {
    if (wavBuffer.length < 44 || wavBuffer.toString('ascii', 0, 4) !== 'RIFF') {
      return wavBuffer;
    }

    let offset = 12;
    let sampleRate = 24000;
    let numChannels = 1;
    let bitsPerSample = 16;
    let dataOffset = -1;
    let dataSize = 0;

    while (offset + 8 <= wavBuffer.length) {
      const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
      const chunkSize = wavBuffer.readUInt32LE(offset + 4);
      const bodyStart = offset + 8;
      if (chunkId === 'fmt ' && chunkSize >= 16 && bodyStart + 16 <= wavBuffer.length) {
        numChannels = wavBuffer.readUInt16LE(bodyStart + 2);
        sampleRate = wavBuffer.readUInt32LE(bodyStart + 4);
        bitsPerSample = wavBuffer.readUInt16LE(bodyStart + 14);
      } else if (chunkId === 'data') {
        dataOffset = bodyStart;
        dataSize = Math.min(chunkSize, wavBuffer.length - bodyStart);
        break;
      }
      offset = bodyStart + chunkSize + (chunkSize % 2);
    }

    if (dataOffset < 0 || dataSize <= 0 || bitsPerSample !== 16 || numChannels !== 1) {
      return wavBuffer;
    }

    const sampleCount = Math.floor(dataSize / 2);
    const durationSec = sampleCount / sampleRate;
    let peak = 0;
    let firstWindowPeak = 0;
    const firstWindowSamples = Math.min(sampleCount, Math.floor(sampleRate * 0.03));

    for (let i = 0; i < sampleCount; i++) {
      const absVal = Math.abs(wavBuffer.readInt16LE(dataOffset + i * 2));
      if (absVal > peak) peak = absVal;
      if (i < firstWindowSamples && absVal > firstWindowPeak) firstWindowPeak = absVal;
    }

    const needsPadding = durationSec < 0.45 || firstWindowPeak > 400;
    const needsGain = peak > 80 && peak < 14000;
    if (!needsPadding && !needsGain) {
      return wavBuffer;
    }

    const gain = needsGain ? Math.min(3.5, 19000 / peak) : 1.0;
    const leadSamples = needsPadding ? Math.floor(sampleRate * 0.09) : 0;
    const tailSamples = needsPadding ? Math.floor(sampleRate * 0.14) : 0;
    const totalSamples = leadSamples + sampleCount + tailSamples;
    const outDataBytes = totalSamples * 2;
    const out = Buffer.alloc(44 + outDataBytes);

    out.write('RIFF', 0, 'ascii');
    out.writeUInt32LE(36 + outDataBytes, 4);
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
    out.writeUInt32LE(outDataBytes, 40);

    for (let i = 0; i < sampleCount; i++) {
      const val = wavBuffer.readInt16LE(dataOffset + i * 2);
      const scaled = Math.max(-32767, Math.min(32767, Math.round(val * gain)));
      out.writeInt16LE(scaled, 44 + (leadSamples + i) * 2);
    }

    return out;
  } catch {
    return wavBuffer;
  }
}

function listHumanAudioFiles(): string[] {
  const publicAudioDir = path.resolve(__dirname, 'public/audio');
  const results: string[] = [];
  if (!fs.existsSync(publicAudioDir)) return results;

  const walk = (dir: string) => {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(mp3|wav|ogg|m4a)$/i.test(entry.name)) {
        const rel = path.relative(path.resolve(__dirname, 'public'), fullPath).replace(/\\/g, '/');
        results.push(`/${rel}`);
      }
    }
  };

  walk(publicAudioDir);
  return results;
}

function listCachedPhonemes(): Record<EnglishAccent, string[]> {
  const cached: Record<EnglishAccent, string[]> = {
    'en-GB': [],
    'en-US': [],
  };
  try {
    if (!fs.existsSync(diskCacheDir)) return cached;
    const files = fs.readdirSync(diskCacheDir);
    for (const file of files) {
      const match = /^phoneme_(en-GB|en-US)_([a-z0-9]+)\.wav$/i.exec(file);
      if (match) {
        const accent = match[1] as EnglishAccent;
        const key = match[2].toLowerCase();
        if (!cached[accent].includes(key)) {
          cached[accent].push(key);
        }
      }
    }
  } catch {
    // Ignore disk read error
  }
  return cached;
}

function parseQuotaRetrySeconds(message: string): number {
  const secMatch = /retry in\s+([0-9]+(?:\.[0-9]+)?)s/i.exec(message);
  if (secMatch) {
    return Math.max(60, Math.ceil(Number(secMatch[1])));
  }
  const hourMinMatch = /(\d+)h(\d+)m/i.exec(message);
  if (hourMinMatch) {
    return Number(hourMinMatch[1]) * 3600 + Number(hourMinMatch[2]) * 60;
  }
  return 1800; // Default 30 minutes cooldown on 429
}

function isQuotaError(err: unknown): { matched: boolean; message: string; retryAfterSeconds: number } {
  const message = err instanceof Error ? err.message : String(err || 'Speech generation failed.');
  const lower = message.toLowerCase();
  const matched =
    lower.includes('429') ||
    lower.includes('too_many_requests') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota');
  return {
    matched,
    message,
    retryAfterSeconds: matched ? parseQuotaRetrySeconds(message) : 0,
  };
}

function buildPhonicsPrompt(payload: TtsPayload): {
  model: 'gemini-3.8-flash-lite-tts';
  text: string;
  style: string;
  cacheKey: string;
} {
  const accent: EnglishAccent = payload.accent === 'en-US' ? 'en-US' : 'en-GB';
  const accentLabel = accent === 'en-GB' ? 'British' : 'American';
  const cleanKey = String(payload.key || '').trim().slice(0, 260);

  if (payload.kind === 'phoneme') {
    const cleanPhoneme = cleanKey.toLowerCase().replace(/[^a-z]/g, '');
    if (cleanPhoneme === 'q') {
      return {
        model: DEFAULT_TTS_MODEL,
        text: 'kw',
        style: `Warm ${accentLabel} primary phonics teacher demonstrating ONLY the crisp /kw/ sound as at the start of queen`,
        cacheKey: `phoneme_${accent}_q`,
      };
    }

    const entry = resolvePhonemeCatalogEntry(cleanPhoneme);

    if (entry) {
      return {
        model: DEFAULT_TTS_MODEL,
        text: entry.ttsText,
        style: accent === 'en-GB' ? entry.ttsStyleUK : entry.ttsStyleUS,
        cacheKey: `phoneme_${accent}_${entry.key}`,
      };
    }

    // Consonant blend or compound grapheme fallback (e.g., bl, st, ck, nk)
    return {
      model: DEFAULT_TTS_MODEL,
      text: cleanPhoneme,
      style: `Warm ${accentLabel} primary-school phonics teacher demonstrating ONLY the pure consonant blend sound "${cleanPhoneme}" smoothly with zero trailing "uh" vowel`,
      cacheKey: `phoneme_${accent}_${cleanPhoneme}`,
    };
  }

  if (payload.kind === 'letter-name') {
    const letter = cleanKey.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1) || 'A';
    return {
      model: DEFAULT_TTS_MODEL,
      text: `The letter ${letter}.`,
      style: `Warm ${accentLabel} primary-school teacher clearly stating the alphabet letter name`,
      cacheKey: `letter_${accent}_${letter}`,
    };
  }

  if (payload.kind === 'word') {
    const safeWord = cleanKey.replace(/[^a-zA-Z0-9' -]/g, '').toLowerCase();
    return {
      model: DEFAULT_TTS_MODEL,
      text: safeWord,
      style: `Warm, friendly ${accentLabel} primary-school reading teacher pronouncing a single word clearly for young children`,
      cacheKey: `word_${accent}_${safeWord.replace(/[^a-z0-9]/g, '_')}`,
    };
  }

  // Sentence / instruction
  const safeSentence = cleanKey.replace(/\s+/g, ' ');
  return {
    model: DEFAULT_TTS_MODEL,
    text: safeSentence,
    style: `Warm, encouraging ${accentLabel} primary-school teacher reading aloud clearly at a gentle pace for children`,
    cacheKey: `sentence_${accent}_${Buffer.from(safeSentence).toString('base64url').slice(0, 48)}`,
  };
}

function getCachedWav(cacheKey: string): Buffer | null {
  const mem = memoryWavCache.get(cacheKey);
  if (mem) return mem;

  const filePath = path.join(diskCacheDir, `${cacheKey}.wav`);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath);
      if (raw.length > 44) {
        const buf = ensureAudibleWav(raw);
        memoryWavCache.set(cacheKey, buf);
        return buf;
      }
    }
  } catch {
    // Ignore disk read failure
  }
  return null;
}

function setCachedWav(cacheKey: string, wavBuffer: Buffer): Buffer {
  const normalized = ensureAudibleWav(wavBuffer);
  if (memoryWavCache.size > 400) {
    const firstKey = memoryWavCache.keys().next().value;
    if (firstKey) memoryWavCache.delete(firstKey);
  }
  memoryWavCache.set(cacheKey, normalized);

  const filePath = path.join(diskCacheDir, `${cacheKey}.wav`);
  try {
    fs.writeFileSync(filePath, normalized);
  } catch {
    // Ignore disk write failure
  }
  return normalized;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/tts/status', (_req, res) => {
    const liveAvailable = Boolean(audioAi);
    res.json({
      aiVoiceAvailable: liveAvailable,
      aiConfigured: liveAvailable,
      quotaLimited: false,
      retryAfterSeconds: 0,
      modelPhonemes: 'gemini-4-live',
      modelWords: Date.now() < quotaCooldownUntil ? 'gemini-4-live' : DEFAULT_TTS_MODEL,
      humanAudioFiles: listHumanAudioFiles(),
      cachedPhonemes: listCachedPhonemes(),
    });
  });

  app.post('/api/tts/phonics', async (req, res) => {
    const body = req.body as Partial<TtsPayload> | undefined;
    if (!body || !body.kind || !body.key) {
      res.status(400).json({ error: 'Missing required fields: kind and key.' });
      return;
    }

    if (!['phoneme', 'word', 'letter-name', 'sentence'].includes(body.kind)) {
      res.status(400).json({ error: 'Invalid audio kind.' });
      return;
    }

    const accent: EnglishAccent = body.accent === 'en-US' ? 'en-US' : 'en-GB';
    const spec = buildPhonicsPrompt({
      kind: body.kind,
      key: String(body.key),
      accent,
    });

    // Always serve cached WAV hits immediately even if live generation is cooling down
    const cached = getCachedWav(spec.cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('X-Winkey-Audio-Cache', 'hit');
      res.send(cached);
      return;
    }

    if (!audioAi) {
      res.status(503).json({
        error: 'Server AI Teacher Voice is not configured.',
        code: 'NOT_CONFIGURED',
      });
      return;
    }

    const requestKind = body.kind;
    const requestKey = String(body.key);

    // For isolated phonemes, always use our verified Gemini Live anchor-segmentation engine
    // (accurate IPA phoneme articulation without letter names or schwa "uh").
    if (requestKind === 'phoneme') {
      try {
        const liveWav = await generateWavViaLiveApi(audioAi, 'phoneme', requestKey, accent);
        const wavBuffer = setCachedWav(spec.cacheKey, liveWav);
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('X-Winkey-Audio-Cache', 'miss-live');
        res.send(wavBuffer);
        return;
      } catch (err) {
        const quotaInfo = isQuotaError(err);
        res.status(quotaInfo.matched ? 429 : 502).json({
          error: quotaInfo.message,
          retryAfterSeconds: quotaInfo.retryAfterSeconds,
        });
        return;
      }
    }

    const now = Date.now();
    if (now >= quotaCooldownUntil) {
      try {
        const interaction = await Promise.race([
          audioAi.interactions.create(
            {
              model: spec.model,
              input: [
                {
                  type: 'text',
                  text: spec.text,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: spec.style,
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  {
                    language: accent,
                    voice: 'Kore',
                  },
                ],
              },
              store: false,
            },
            { maxRetries: 0, timeout: 8000 }
          ),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('TTS upstream timeout')), 8500)
          ),
        ]);

        const base64Audio = interaction.output_audio?.data;
        if (base64Audio) {
          const wavBuffer = setCachedWav(spec.cacheKey, Buffer.from(base64Audio, 'base64'));
          res.setHeader('Content-Type', 'audio/wav');
          res.setHeader('X-Winkey-Audio-Cache', 'miss');
          res.send(wavBuffer);
          return;
        }
      } catch (err) {
        const quotaInfo = isQuotaError(err);
        if (quotaInfo.matched) {
          quotaCooldownUntil = Date.now() + quotaInfo.retryAfterSeconds * 1000;
          savePersistedQuotaCooldown(quotaCooldownUntil);
        }
        // Fall through cleanly to Gemini Live voice generation below
      }
    }

    try {
      const liveWav = await generateWavViaLiveApi(audioAi, requestKind, requestKey, accent);
      const wavBuffer = setCachedWav(spec.cacheKey, liveWav);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('X-Winkey-Audio-Cache', 'miss-live');
      res.send(wavBuffer);
    } catch (err) {
      const quotaInfo = isQuotaError(err);
      res.status(quotaInfo.matched ? 429 : 502).json({
        error: quotaInfo.message,
        retryAfterSeconds: quotaInfo.retryAfterSeconds,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Winkey Words server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Winkey Words server:', err);
  process.exit(1);
});
