// Authentic Human-Recording-First + Natural AI Phonics Teacher Voice Audio Engine for Winkey Words
// Priority 1: Real human-recorded audio files in /audio/ (or teacher-uploaded recordings in Cache API) -> "human-recording"
// Priority 2: Natural AI Phonics Teacher Voice from /api/tts/phonics (cached in Cache API for instant offline replay) -> "ai-teacher-voice"
// Priority 3: Offline warm acoustic phoneme / OS speech fallback -> "acoustic-fallback" / "speech-fallback"
// Never claims AI or fallback audio is human-recorded.

import {
  CORE_AUDIO_ASSET_SLOTS,
  EnglishAccent,
  getLetterNameCandidatePaths,
  getPhonemeCandidatePaths,
  getPhonemePrimaryPath,
  getSentenceCandidatePaths,
  getStoryCandidatePaths,
  getWordCandidatePaths,
  PHONEMES_44_CATALOG,
  resolvePhonemeCatalogEntry,
} from '../data/audioCatalog';

export type AudioSpeed = 'normal' | 'slow';
export type AudioPlaybackSource =
  | 'human-recording'
  | 'ai-teacher-voice'
  | 'acoustic-fallback'
  | 'speech-fallback';
export type AudioAssetStatus = 'human-recording' | 'missing' | 'unknown';

export interface PlaybackCallbacks {
  onStep?: (index: number) => void;
  onBlend?: () => void;
  onComplete?: () => void;
}

export interface AudioPlaybackReport {
  source: AudioPlaybackSource;
  accent: EnglishAccent;
  path?: string;
  label: string;
}

export const HUMAN_AUDIO_CACHE_NAME = 'winkey-words-human-audio-v1';
export const AI_TTS_CACHE_NAME = 'winkey-words-ai-tts-v3';

let sharedAudioCtx: AudioContext | null = null;
let activeSequenceId = 0;
let activePlayRequestId = 0;
let soundEffectsEnabled = true;
let activeAccent: EnglishAccent = 'en-GB';
let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let aiServerAvailable: boolean | null = null;
let aiQuotaLimited = false;
let aiQuotaRetryAfterSeconds = 0;
let knownHumanAudioFiles: Set<string> | null = null;
let inventoryPromise: Promise<void> | null = null;

const assetStatusMap = new Map<string, AudioAssetStatus>();
const aiCachedKeys = new Set<string>();
const serverCachedPhonemes = new Set<string>();
const inFlightTtsRequests = new Map<string, Promise<Blob | null>>();

let lastPlaybackReport: AudioPlaybackReport = {
  source: 'acoustic-fallback',
  accent: 'en-GB',
  label: 'Ready',
};

type AudioListener = () => void;
const statusListeners = new Set<AudioListener>();

function notifyListeners(): void {
  statusListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribeAudioStatus(listener: AudioListener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

export function setSoundEffectsEnabled(enabled: boolean): void {
  soundEffectsEnabled = enabled;
}

export function setAudioAccent(accent: EnglishAccent): void {
  if (activeAccent !== accent) {
    activeAccent = accent;
    lastPlaybackReport = {
      ...lastPlaybackReport,
      accent,
    };
    notifyListeners();
  }
}

export function getAudioAccent(): EnglishAccent {
  return activeAccent;
}

export function getLastPlaybackReport(): AudioPlaybackReport {
  return lastPlaybackReport;
}

export function getAudioAssetStatus(primaryPath: string): AudioAssetStatus {
  const mapped = assetStatusMap.get(primaryPath);
  if (mapped === 'human-recording') return 'human-recording';
  if (knownHumanAudioFiles) {
    const relative = primaryPath.startsWith('/audio/')
      ? primaryPath.slice('/audio/'.length)
      : primaryPath;
    if (
      knownHumanAudioFiles.has(`/audio/${activeAccent}/${relative}`) ||
      knownHumanAudioFiles.has(`/audio/${activeAccent}/${relative}`.replace(/\.mp3$/i, '.wav')) ||
      knownHumanAudioFiles.has(primaryPath) ||
      knownHumanAudioFiles.has(primaryPath.replace(/\.mp3$/i, '.wav'))
    ) {
      return 'human-recording';
    }
  }
  return mapped ?? 'unknown';
}

export function getPhonemeAssetStatus(rawKey: string): AudioAssetStatus {
  return getAudioAssetStatus(getPhonemePrimaryPath(rawKey));
}

export function isAiVoiceAvailable(): boolean {
  return aiServerAvailable === true && !aiQuotaLimited;
}

export function isAiQuotaLimited(): boolean {
  return aiQuotaLimited;
}

export function getAiQuotaRetryAfterSeconds(): number {
  return aiQuotaRetryAfterSeconds;
}

function normalizePhonemeKey(rawKey: string): string {
  const clean = rawKey.toLowerCase().replace(/[^a-z]/g, '');
  return resolvePhonemeCatalogEntry(clean)?.key ?? clean;
}

export function isPhonemeAiCached(rawKey: string, accent: EnglishAccent = activeAccent): boolean {
  const key = normalizePhonemeKey(rawKey);
  return (
    aiCachedKeys.has(`phoneme:${accent}:${key}`) ||
    serverCachedPhonemes.has(`${accent}:${key}`)
  );
}

export function getAiCachedPhonemeCount(accent: EnglishAccent = activeAccent): number {
  return PHONEMES_44_CATALOG.filter((p) =>
    isPhonemeAiCached(p.key, accent)
  ).length;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isWebAudioSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    )
  );
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

async function ensureAudioContext(): Promise<AudioContext | null> {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      await Promise.race([
        ctx.resume(),
        new Promise<void>((r) => setTimeout(r, 250)),
      ]);
    } catch {
      // Continue anyway
    }
  }
  return ctx;
}

function isValidAudioResponse(res: Response): boolean {
  if (!res.ok) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/json') || ct.startsWith('text/')) {
    return false;
  }
  return ct.startsWith('audio/') || ct === 'application/octet-stream' || ct === '';
}

function toAbsoluteCacheRequest(path: string): string {
  if (typeof window === 'undefined') return path;
  return new URL(path, window.location.origin).toString();
}

export async function refreshAudioInventory(
  accent: EnglishAccent = activeAccent
): Promise<void> {
  if (typeof window === 'undefined') return;
  if (inventoryPromise) return inventoryPromise;

  inventoryPromise = (async () => {
    // 1. Fetch server inventory & TTS status once (<5ms, avoids hundreds of 404 HTML fetches)
    try {
      const statusRes = await fetch('/api/tts/status');
      if (statusRes.ok) {
        const data = (await statusRes.json()) as {
          aiVoiceAvailable?: boolean;
          aiConfigured?: boolean;
          quotaLimited?: boolean;
          retryAfterSeconds?: number;
          humanAudioFiles?: string[];
          cachedPhonemes?: Partial<Record<EnglishAccent, string[]>>;
        };
        aiServerAvailable = Boolean(data.aiConfigured ?? data.aiVoiceAvailable);
        aiQuotaLimited = Boolean(data.quotaLimited);
        aiQuotaRetryAfterSeconds = Number(data.retryAfterSeconds || 0);
        knownHumanAudioFiles = new Set(data.humanAudioFiles ?? []);

        serverCachedPhonemes.clear();
        (['en-GB', 'en-US'] as EnglishAccent[]).forEach((acc) => {
          (data.cachedPhonemes?.[acc] ?? []).forEach((k) => {
            serverCachedPhonemes.add(`${acc}:${k.toLowerCase()}`);
          });
        });
      }
    } catch {
      aiServerAvailable = false;
    }

    // 2. Sync status for CORE_AUDIO_ASSET_SLOTS from browser Cache API + server file list
    if ('caches' in window) {
      try {
        const humanCache = await window.caches.open(HUMAN_AUDIO_CACHE_NAME);
        for (const slot of CORE_AUDIO_ASSET_SLOTS) {
          const relative = slot.path.startsWith('/audio/') ? slot.path.slice('/audio/'.length) : slot.path;
          const candidates = [
            `/audio/${accent}/${relative}`,
            `/audio/${accent}/${relative}`.replace(/\.mp3$/i, '.wav'),
            slot.path,
            slot.path.replace(/\.mp3$/i, '.wav'),
          ];
          let isReady = false;
          for (const cand of candidates) {
            if (knownHumanAudioFiles?.has(cand)) {
              isReady = true;
              break;
            }
            const match = await humanCache.match(toAbsoluteCacheRequest(cand));
            if (match && isValidAudioResponse(match)) {
              isReady = true;
              break;
            }
          }
          assetStatusMap.set(slot.path, isReady ? 'human-recording' : 'missing');
        }

        const aiCache = await window.caches.open(AI_TTS_CACHE_NAME);
        for (const p of PHONEMES_44_CATALOG) {
          const match = await aiCache.match(getAiCacheUrl('phoneme', accent, p.key));
          if (match) {
            aiCachedKeys.add(`phoneme:${accent}:${p.key}`);
          }
        }
      } catch {
        // Ignore Cache API read errors
      }
    }

    notifyListeners();
  })().finally(() => {
    inventoryPromise = null;
  });

  return inventoryPromise;
}

/**
 * Checks Cache API first (teacher uploads + precached real recordings),
 * then tries fetching /audio/... ONLY when knownHumanAudioFiles lists that file (eliminates wasted SPA HTML fetches).
 */
async function resolveHumanRecordingBlob(
  candidatePaths: string[],
  primaryPathForStatus: string
): Promise<{ blob: Blob; matchedPath: string } | null> {
  if (typeof window === 'undefined') return null;

  if ('caches' in window) {
    try {
      const cache = await window.caches.open(HUMAN_AUDIO_CACHE_NAME);
      for (const path of candidatePaths) {
        const cached = await cache.match(toAbsoluteCacheRequest(path));
        if (cached && isValidAudioResponse(cached)) {
          const blob = await cached.blob();
          if (blob.size > 128) {
            assetStatusMap.set(primaryPathForStatus, 'human-recording');
            return { blob, matchedPath: path };
          }
        }
      }
    } catch {
      // Cache API unavailable
    }
  }

  if (knownHumanAudioFiles === null) {
    await refreshAudioInventory(activeAccent);
  }

  const fetchCandidates = knownHumanAudioFiles
    ? candidatePaths.filter((p) => knownHumanAudioFiles!.has(p))
    : [];

  for (const path of fetchCandidates) {
    try {
      const res = await fetch(path, { cache: 'force-cache' });
      if (!isValidAudioResponse(res)) {
        continue;
      }
      const blob = await res.blob();
      if (blob.size <= 128 || blob.type.includes('text/html')) {
        continue;
      }
      if ('caches' in window) {
        try {
          const cache = await window.caches.open(HUMAN_AUDIO_CACHE_NAME);
          await cache.put(
            toAbsoluteCacheRequest(path),
            new Response(blob, {
              headers: { 'Content-Type': blob.type || 'audio/mpeg' },
            })
          );
        } catch {
          // Ignore cache write error
        }
      }
      assetStatusMap.set(primaryPathForStatus, 'human-recording');
      return { blob, matchedPath: path };
    } catch {
      // Continue trying next candidate
    }
  }

  assetStatusMap.set(primaryPathForStatus, 'missing');
  return null;
}

type TtsKind = 'phoneme' | 'word' | 'letter-name' | 'sentence';

function getAiCacheUrl(kind: TtsKind, accent: EnglishAccent, key: string): string {
  const normalized =
    kind === 'phoneme'
      ? normalizePhonemeKey(key)
      : kind === 'letter-name'
      ? key.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
      : key.trim().toLowerCase();
  return toAbsoluteCacheRequest(
    `/__winkey_ai_tts__/${kind}/${accent}/${encodeURIComponent(normalized)}`
  );
}

/**
 * Resolves natural AI Phonics Teacher Voice from local Cache API or /api/tts/phonics.
 * Never claims AI-generated audio is a human recording.
 */
async function resolveAiTeacherVoiceBlob(
  kind: TtsKind,
  key: string,
  accent: EnglishAccent
): Promise<Blob | null> {
  if (typeof window === 'undefined') return null;

  const normalizedKey =
    kind === 'phoneme'
      ? normalizePhonemeKey(key)
      : kind === 'letter-name'
      ? key.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
      : key.trim().toLowerCase();
  const memKey = `${kind}:${accent}:${normalizedKey}`;
  const cacheUrl = getAiCacheUrl(kind, accent, key);

  // 1. Check Cache API first so repeat plays and offline sessions are instantaneous
  if ('caches' in window) {
    try {
      const cache = await window.caches.open(AI_TTS_CACHE_NAME);
      const cached = await cache.match(cacheUrl);
      if (cached && isValidAudioResponse(cached)) {
        const blob = await cached.blob();
        if (blob.size > 44) {
          aiCachedKeys.add(memKey);
          return blob;
        }
      }
    } catch {
      // Cache API unavailable
    }
  }

  if (knownHumanAudioFiles === null) {
    await refreshAudioInventory(accent);
  }

  const isKnownServerCacheHit =
    kind === 'phoneme' && serverCachedPhonemes.has(`${accent}:${normalizedKey}`);

  // If live TTS is unavailable or quota-limited, still allow downloading files already in server .tts-cache/
  if (!isKnownServerCacheHit && (aiServerAvailable === false || aiQuotaLimited)) {
    return null;
  }

  // Deduplicate concurrent requests for the exact same sound
  const existing = inFlightTtsRequests.get(memKey);
  if (existing) {
    return existing;
  }

  const fetchPromise = (async (): Promise<Blob | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const res = await fetch('/api/tts/phonics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, key, accent }),
        signal: controller.signal,
      });

      if (!res.ok) {
        if (res.status === 503) {
          aiServerAvailable = false;
        } else if (res.status === 429) {
          aiQuotaLimited = true;
          try {
            const errJson = (await res.json()) as { retryAfterSeconds?: number };
            if (errJson.retryAfterSeconds) {
              aiQuotaRetryAfterSeconds = errJson.retryAfterSeconds;
            }
          } catch {
            // Ignore JSON parse error
          }
        }
        notifyListeners();
        return null;
      }

      if (!isValidAudioResponse(res)) {
        return null;
      }

      const blob = await res.blob();
      if (blob.size <= 44) return null;

      aiServerAvailable = true;
      aiCachedKeys.add(memKey);
      if (kind === 'phoneme') {
        serverCachedPhonemes.add(`${accent}:${normalizedKey}`);
      }

      if ('caches' in window) {
        try {
          const cache = await window.caches.open(AI_TTS_CACHE_NAME);
          await cache.put(
            cacheUrl,
            new Response(blob, {
              headers: { 'Content-Type': 'audio/wav' },
            })
          );
        } catch {
          // Ignore cache write error
        }
      }

      notifyListeners();
      return blob;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inFlightTtsRequests.delete(memKey);
    }
  })();

  inFlightTtsRequests.set(memKey, fetchPromise);
  return fetchPromise;
}

function stopActiveHtmlAudio(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = '';
    } catch {
      // Ignore cleanup errors
    }
    activeAudioEl = null;
  }
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore cleanup errors
    }
    activeObjectUrl = null;
  }
}

async function playAudioBlob(
  blob: Blob,
  speed: AudioSpeed,
  source: AudioPlaybackSource,
  matchedPath: string | undefined,
  label: string,
  accent: EnglishAccent
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  stopActiveHtmlAudio();

  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      activeAudioEl = audio;
      activeObjectUrl = url;

      const audioWithPitch = audio as HTMLAudioElement & {
        mozPreservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      audioWithPitch.preservesPitch = true;
      audioWithPitch.mozPreservesPitch = true;
      audioWithPitch.webkitPreservesPitch = true;
      audio.playbackRate = speed === 'slow' ? 0.78 : 1.0;

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (activeAudioEl === audio) {
          stopActiveHtmlAudio();
        }
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      lastPlaybackReport = {
        source,
        accent,
        path: matchedPath,
        label,
      };
      notifyListeners();

      audio.play().catch(() => finish(false));
      setTimeout(() => finish(true), 12000);
    } catch {
      resolve(false);
    }
  });
}

export async function saveCustomAudioRecording(
  targetPath: string,
  file: Blob
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await window.caches.open(HUMAN_AUDIO_CACHE_NAME);
    const resp = new Response(file, {
      headers: {
        'Content-Type': file.type || 'audio/mpeg',
      },
    });
    await cache.put(toAbsoluteCacheRequest(targetPath), resp);
    assetStatusMap.set(targetPath, 'human-recording');
    notifyListeners();
    return true;
  } catch {
    return false;
  }
}

export async function removeCustomAudioRecording(targetPath: string): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(HUMAN_AUDIO_CACHE_NAME);
    await cache.delete(toAbsoluteCacheRequest(targetPath));
    assetStatusMap.set(targetPath, 'missing');
    notifyListeners();
  } catch {
    // Ignore errors
  }
}

export async function probeAudioCatalogStatus(
  accent: EnglishAccent = activeAccent
): Promise<{ readyCount: number; missingCount: number; totalCount: number }> {
  await refreshAudioInventory(accent);

  let readyCount = 0;
  let missingCount = 0;
  for (const slot of CORE_AUDIO_ASSET_SLOTS) {
    if (getAudioAssetStatus(slot.path) === 'human-recording') {
      readyCount += 1;
    } else {
      missingCount += 1;
    }
  }

  return {
    readyCount,
    missingCount,
    totalCount: CORE_AUDIO_ASSET_SLOTS.length,
  };
}

export async function preloadEssentialPhonicsAudio(
  accent: EnglishAccent = activeAccent
): Promise<number> {
  await refreshAudioInventory(accent);

  // Pre-cache ONLY verified human audio files present on the server;
  // do NOT eagerly generate AI TTS on page load so daily quota isn't exhausted automatically.
  let cachedCount = 0;
  const essentialSlots = CORE_AUDIO_ASSET_SLOTS.filter(
    (s) => s.category === 'phonemes' || s.category === 'vowels' || s.category === 'digraphs'
  );
  for (const slot of essentialSlots) {
    if (knownHumanAudioFiles && knownHumanAudioFiles.size > 0) {
      const relative = slot.path.startsWith('/audio/') ? slot.path.slice('/audio/'.length) : slot.path;
      const found = await resolveHumanRecordingBlob(
        [`/audio/${accent}/${relative}`, slot.path, slot.path.replace(/\.mp3$/i, '.wav')],
        slot.path
      );
      if (found) cachedCount += 1;
    }
  }

  notifyListeners();
  return cachedCount;
}

/**
 * Explicitly generates & caches all 44 English phoneme AI Teacher Voice clips in browser Cache API
 * when triggered by a teacher. Stops cleanly if upstream Free Tier quota (429) is reached.
 */
export async function preloadAllAiPhonicsVoices(
  accent: EnglishAccent = activeAccent,
  onProgress?: (completed: number, total: number) => void
): Promise<{ ready: number; quotaLimited: boolean }> {
  await refreshAudioInventory(accent);
  let ready = 0;
  const total = PHONEMES_44_CATALOG.length;

  for (let i = 0; i < total; i++) {
    const entry = PHONEMES_44_CATALOG[i];
    const blob = await resolveAiTeacherVoiceBlob('phoneme', entry.key, accent);
    if (blob) {
      ready += 1;
    }
    onProgress?.(i + 1, total);

    if (aiQuotaLimited && !serverCachedPhonemes.has(`${accent}:${entry.key}`)) {
      // Stop issuing futile live requests after 429, while still counting already-cached clips
      for (let j = i + 1; j < total; j++) {
        if (isPhonemeAiCached(PHONEMES_44_CATALOG[j].key, accent)) {
          ready += 1;
        }
      }
      onProgress?.(total, total);
      break;
    }
  }

  notifyListeners();
  return { ready, quotaLimited: aiQuotaLimited };
}

// ---------- Warmer Offline Acoustic Fallback (Used ONLY when offline & uncached) ----------

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playWarmGlottalFormants(
  ctx: AudioContext,
  duration: number,
  f0: number,
  formants: Array<{ freq: number; q: number; gain: number }>,
  volume = 0.56,
  nasalAntiresonance = false
): void {
  const now = ctx.currentTime + 0.015;
  // Sawtooth has strong upper harmonics so F2/F3 formants (1400-2800 Hz) ring out clearly
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(f0, now);
  osc.frequency.linearRampToValueAtTime(f0 * 0.94, now + duration);

  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(f0, now);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.28, now);

  const glottalTilt = ctx.createBiquadFilter();
  glottalTilt.type = 'lowpass';
  glottalTilt.frequency.setValueAtTime(nasalAntiresonance ? 2250 : 3400, now);
  osc.connect(glottalTilt);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-16, now);
  comp.ratio.setValueAtTime(4, now);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.linearRampToValueAtTime(volume, now + 0.035);
  master.gain.setValueAtTime(volume, now + Math.max(0.05, duration - 0.07));
  master.gain.exponentialRampToValueAtTime(0.001, now + duration);

  sub.connect(subGain);
  subGain.connect(master);

  for (const f of formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(f.freq, now);
    bp.Q.setValueAtTime(Math.max(2.6, f.q * 0.7), now);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(f.gain * 1.4, now);
    glottalTilt.connect(bp);
    bp.connect(fg);
    fg.connect(master);
  }

  master.connect(comp);
  comp.connect(ctx.destination);
  osc.start(now);
  sub.start(now);
  osc.stop(now + duration + 0.02);
  sub.stop(now + duration + 0.02);
}

function playNoiseFricative(
  ctx: AudioContext,
  duration: number,
  filters: Array<{ type: BiquadFilterType; freq: number; q: number; gain: number }>,
  voicedF0?: number
): void {
  const now = ctx.currentTime + 0.015;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, duration + 0.05);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(0.42, now + 0.04);
  env.gain.setValueAtTime(0.38, now + Math.max(0.06, duration - 0.07));
  env.gain.exponentialRampToValueAtTime(0.001, now + duration);

  for (const flt of filters) {
    const bq = ctx.createBiquadFilter();
    bq.type = flt.type;
    bq.frequency.setValueAtTime(flt.freq, now);
    bq.Q.setValueAtTime(flt.q, now);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(flt.gain, now);
    noise.connect(bq);
    bq.connect(fg);
    fg.connect(env);
  }

  if (voicedF0) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(voicedF0, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0.35, now);
    osc.connect(lp);
    lp.connect(vg);
    vg.connect(env);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  env.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration + 0.02);
}

function playCrispStopBurst(
  ctx: AudioContext,
  centerFreq: number,
  q: number,
  voiced: boolean,
  durationSec = 0.11
): void {
  const now = ctx.currentTime + 0.015;

  if (voiced) {
    const voice = ctx.createOscillator();
    voice.type = 'triangle';
    voice.frequency.setValueAtTime(165, now);
    voice.frequency.exponentialRampToValueAtTime(120, now + 0.085);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(700, now);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0.001, now);
    vg.gain.linearRampToValueAtTime(0.55, now + 0.015);
    vg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    voice.connect(lp);
    lp.connect(vg);
    vg.connect(ctx.destination);
    voice.start(now);
    voice.stop(now + 0.1);
  }

  const burstDelay = voiced ? 0.04 : 0;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, durationSec + 0.04);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(centerFreq, now + burstDelay);
  bp.Q.setValueAtTime(Math.max(0.9, q * 0.65), now + burstDelay);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(Math.max(600, centerFreq * 0.45), now + burstDelay);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now + burstDelay);
  env.gain.linearRampToValueAtTime(voiced ? 0.72 : 0.85, now + burstDelay + 0.01);
  env.gain.exponentialRampToValueAtTime(0.001, now + burstDelay + durationSec);

  noise.connect(bp);
  noise.connect(hp);
  bp.connect(env);
  hp.connect(env);
  env.connect(ctx.destination);
  noise.start(now + burstDelay);
  noise.stop(now + burstDelay + durationSec + 0.02);
}

async function playAcousticPhonemeFallback(
  key: string,
  speed: AudioSpeed,
  accent: EnglishAccent
): Promise<void> {
  const ctx = await ensureAudioContext();
  const stretch = speed === 'slow' ? 1.32 : 1;

  if (!ctx) {
    return;
  }

  lastPlaybackReport = {
    source: 'acoustic-fallback',
    accent,
    path: getPhonemePrimaryPath(key),
    label: `/${key}/`,
  };
  notifyListeners();

  return new Promise((resolve) => {
    let durationMs = Math.round(400 * stretch);

    switch (key) {
      case 'm':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          175,
          [
            { freq: 280, q: 4, gain: 0.95 },
            { freq: 980, q: 5.5, gain: 0.5 },
            { freq: 2150, q: 7, gain: 0.25 },
          ],
          0.56,
          true
        );
        break;
      case 'n':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          182,
          [
            { freq: 290, q: 4, gain: 0.9 },
            { freq: 1550, q: 5.5, gain: 0.72 },
            { freq: 2450, q: 7, gain: 0.35 },
          ],
          0.58,
          true
        );
        break;
      case 's':
        durationMs = Math.round(440 * stretch);
        playNoiseFricative(ctx, durationMs / 1000, [
          { type: 'bandpass', freq: 5400, q: 3.2, gain: 0.7 },
          { type: 'bandpass', freq: 7600, q: 4.0, gain: 0.45 },
        ]);
        break;
      case 'z':
        durationMs = Math.round(420 * stretch);
        playNoiseFricative(
          ctx,
          durationMs / 1000,
          [
            { type: 'bandpass', freq: 5100, q: 3.2, gain: 0.55 },
            { type: 'bandpass', freq: 7200, q: 4.0, gain: 0.35 },
          ],
          175
        );
        break;
      case 'f':
      case 'ph':
        durationMs = Math.round(410 * stretch);
        playNoiseFricative(ctx, durationMs / 1000, [
          { type: 'highpass', freq: 2200, q: 0.8, gain: 0.42 },
          { type: 'bandpass', freq: 4400, q: 1.5, gain: 0.48 },
        ]);
        break;
      case 'v':
        durationMs = Math.round(410 * stretch);
        playNoiseFricative(
          ctx,
          durationMs / 1000,
          [
            { type: 'bandpass', freq: 2600, q: 1.6, gain: 0.35 },
            { type: 'bandpass', freq: 4200, q: 2.0, gain: 0.25 },
          ],
          170
        );
        break;
      case 'h':
        durationMs = Math.round(320 * stretch);
        playNoiseFricative(ctx, durationMs / 1000, [
          { type: 'bandpass', freq: 1450, q: 1.2, gain: 0.55 },
          { type: 'bandpass', freq: 2600, q: 1.6, gain: 0.32 },
        ]);
        break;
      case 'l':
        durationMs = Math.round(410 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          185,
          [
            { freq: 360, q: 4.5, gain: 0.9 },
            { freq: 1080, q: 6, gain: 0.65 },
            { freq: 2550, q: 8, gain: 0.35 },
          ],
          0.56
        );
        break;
      case 'r':
        durationMs = Math.round(400 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          180,
          [
            { freq: 420, q: 4.5, gain: 0.9 },
            { freq: 1180, q: 5.5, gain: 0.68 },
            { freq: 1680, q: 7, gain: 0.5 },
          ],
          0.56
        );
        break;
      case 'p':
        durationMs = 190;
        playCrispStopBurst(ctx, 1300, 1.3, false, 0.105);
        break;
      case 't':
        durationMs = 200;
        playCrispStopBurst(ctx, 3900, 1.5, false, 0.115);
        break;
      case 'c':
      case 'k':
      case 'ck':
        durationMs = 200;
        playCrispStopBurst(ctx, 2150, 1.5, false, 0.115);
        break;
      case 'q':
        durationMs = 270;
        playCrispStopBurst(ctx, 2100, 1.5, false, 0.07);
        setTimeout(() => {
          playWarmGlottalFormants(
            ctx,
            0.18,
            185,
            [
              { freq: 330, q: 5, gain: 0.9 },
              { freq: 720, q: 7, gain: 0.52 },
              { freq: 2250, q: 10, gain: 0.16 },
            ],
            0.3
          );
        }, 55);
        break;
      case 'b':
        durationMs = 210;
        playCrispStopBurst(ctx, 1100, 1.3, true, 0.105);
        break;
      case 'd':
        durationMs = 220;
        playCrispStopBurst(ctx, 2750, 1.4, true, 0.11);
        break;
      case 'g':
        durationMs = 215;
        playCrispStopBurst(ctx, 1850, 1.4, true, 0.11);
        break;
      case 'j':
      case 'dge':
        durationMs = 230;
        playCrispStopBurst(ctx, 3300, 1.6, true, 0.125);
        break;
      case 'w':
        durationMs = Math.round(320 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          185,
          [
            { freq: 330, q: 5, gain: 0.9 },
            { freq: 720, q: 7, gain: 0.52 },
            { freq: 2250, q: 10, gain: 0.16 },
          ],
          0.32
        );
        break;
      case 'y':
        durationMs = Math.round(320 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          [
            { freq: 300, q: 5.5, gain: 0.85 },
            { freq: 2100, q: 8, gain: 0.58 },
            { freq: 2950, q: 10, gain: 0.25 },
          ],
          0.32
        );
        break;
      case 'x':
        durationMs = 250;
        playCrispStopBurst(ctx, 2150, 2.0, false, 0.06);
        setTimeout(() => {
          playNoiseFricative(ctx, 0.17, [{ type: 'bandpass', freq: 5400, q: 3.2, gain: 0.65 }]);
        }, 65);
        break;
      case 'a':
        durationMs = Math.round(410 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          195,
          [
            { freq: 670, q: 5.5, gain: 0.88 },
            { freq: 1720, q: 7.5, gain: 0.56 },
            { freq: 2420, q: 10, gain: 0.25 },
          ],
          0.34
        );
        break;
      case 'e':
        durationMs = Math.round(400 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          195,
          [
            { freq: 530, q: 5.5, gain: 0.88 },
            { freq: 1840, q: 7.5, gain: 0.56 },
            { freq: 2480, q: 10, gain: 0.25 },
          ],
          0.34
        );
        break;
      case 'i':
        durationMs = Math.round(410 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          202,
          [
            { freq: 410, q: 4.5, gain: 0.92 },
            { freq: 1990, q: 6, gain: 0.82 },
            { freq: 2560, q: 7, gain: 0.42 },
          ],
          0.6
        );
        break;
      case 'o':
        durationMs = Math.round(410 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          accent === 'en-GB'
            ? [
                { freq: 560, q: 5.5, gain: 0.92 },
                { freq: 880, q: 7.5, gain: 0.56 },
                { freq: 2400, q: 10, gain: 0.16 },
              ]
            : [
                { freq: 730, q: 5.5, gain: 0.92 },
                { freq: 1090, q: 7.5, gain: 0.56 },
                { freq: 2440, q: 10, gain: 0.18 },
              ],
          0.35
        );
        break;
      case 'u':
        durationMs = Math.round(400 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          192,
          [
            { freq: 635, q: 5.5, gain: 0.9 },
            { freq: 1190, q: 7.5, gain: 0.52 },
            { freq: 2390, q: 10, gain: 0.2 },
          ],
          0.34
        );
        break;
      case 'ae':
      case 'ai':
      case 'ay':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          195,
          [
            { freq: 440, q: 5.5, gain: 0.88 },
            { freq: 2150, q: 8, gain: 0.58 },
            { freq: 2680, q: 10, gain: 0.25 },
          ],
          0.34
        );
        break;
      case 'ee':
      case 'ea':
      case 'ey':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          200,
          [
            { freq: 290, q: 5.5, gain: 0.86 },
            { freq: 2290, q: 8, gain: 0.6 },
            { freq: 3010, q: 10, gain: 0.28 },
          ],
          0.34
        );
        break;
      case 'ie':
      case 'igh':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          195,
          [
            { freq: 620, q: 5.5, gain: 0.9 },
            { freq: 1850, q: 7.5, gain: 0.56 },
            { freq: 2520, q: 10, gain: 0.24 },
          ],
          0.34
        );
        break;
      case 'oe':
      case 'oa':
      case 'owlong':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          [
            { freq: 440, q: 5.5, gain: 0.92 },
            { freq: 890, q: 7.5, gain: 0.56 },
            { freq: 2400, q: 10, gain: 0.16 },
          ],
          0.35
        );
        break;
      case 'ue':
      case 'oo':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          192,
          [
            { freq: 310, q: 5.5, gain: 0.92 },
            { freq: 870, q: 7.5, gain: 0.48 },
            { freq: 2240, q: 10, gain: 0.16 },
          ],
          0.35
        );
        break;
      case 'ooshort':
        durationMs = Math.round(370 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          192,
          [
            { freq: 440, q: 5.5, gain: 0.9 },
            { freq: 1020, q: 7.5, gain: 0.52 },
            { freq: 2240, q: 10, gain: 0.18 },
          ],
          0.34
        );
        break;
      case 'sh':
        durationMs = Math.round(430 * stretch);
        playNoiseFricative(ctx, durationMs / 1000, [
          { type: 'bandpass', freq: 2800, q: 2.2, gain: 0.65 },
          { type: 'bandpass', freq: 4100, q: 2.8, gain: 0.45 },
        ]);
        break;
      case 'zh':
        durationMs = Math.round(410 * stretch);
        playNoiseFricative(
          ctx,
          durationMs / 1000,
          [
            { type: 'bandpass', freq: 2700, q: 2.2, gain: 0.55 },
            { type: 'bandpass', freq: 3900, q: 2.8, gain: 0.35 },
          ],
          172
        );
        break;
      case 'ch':
      case 'tch':
        durationMs = 210;
        playCrispStopBurst(ctx, 3100, 2.2, false, 0.055);
        setTimeout(() => {
          playNoiseFricative(ctx, 0.14, [{ type: 'bandpass', freq: 3200, q: 2.4, gain: 0.55 }]);
        }, 45);
        break;
      case 'th':
        durationMs = Math.round(390 * stretch);
        playNoiseFricative(ctx, durationMs / 1000, [
          { type: 'highpass', freq: 2600, q: 0.9, gain: 0.32 },
          { type: 'bandpass', freq: 5200, q: 1.4, gain: 0.28 },
        ]);
        break;
      case 'thvoiced':
        durationMs = Math.round(390 * stretch);
        playNoiseFricative(
          ctx,
          durationMs / 1000,
          [{ type: 'bandpass', freq: 3600, q: 1.6, gain: 0.26 }],
          172
        );
        break;
      case 'wh':
        durationMs = Math.round(320 * stretch);
        playNoiseFricative(ctx, 0.14, [{ type: 'bandpass', freq: 1400, q: 1.4, gain: 0.4 }]);
        setTimeout(() => {
          playWarmGlottalFormants(
            ctx,
            0.22,
            185,
            [
              { freq: 330, q: 5, gain: 0.9 },
              { freq: 720, q: 7, gain: 0.52 },
              { freq: 2250, q: 10, gain: 0.16 },
            ],
            0.3
          );
        }, 90);
        break;
      case 'ng':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          175,
          [
            { freq: 260, q: 5, gain: 0.9 },
            { freq: 1150, q: 7, gain: 0.3 },
            { freq: 2250, q: 9, gain: 0.15 },
          ],
          0.34,
          true
        );
        break;
      case 'oi':
      case 'oy':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          [
            { freq: 490, q: 5.5, gain: 0.9 },
            { freq: 1450, q: 7, gain: 0.56 },
            { freq: 2450, q: 10, gain: 0.2 },
          ],
          0.34
        );
        break;
      case 'ou':
      case 'ow':
        durationMs = Math.round(450 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          [
            { freq: 650, q: 5.5, gain: 0.9 },
            { freq: 1120, q: 7, gain: 0.56 },
            { freq: 2350, q: 10, gain: 0.18 },
          ],
          0.34
        );
        break;
      case 'ar':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          185,
          [
            { freq: 690, q: 5.5, gain: 0.92 },
            { freq: 1140, q: 7, gain: 0.55 },
            { freq: accent === 'en-GB' ? 2450 : 1680, q: 8.5, gain: 0.34 },
          ],
          0.34
        );
        break;
      case 'or':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          185,
          [
            { freq: 480, q: 5.5, gain: 0.92 },
            { freq: 890, q: 7, gain: 0.55 },
            { freq: accent === 'en-GB' ? 2400 : 1680, q: 8.5, gain: 0.34 },
          ],
          0.34
        );
        break;
      case 'er':
      case 'ir':
      case 'ur':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          188,
          [
            { freq: 480, q: 5.5, gain: 0.88 },
            { freq: 1350, q: 7, gain: 0.58 },
            { freq: accent === 'en-GB' ? 2450 : 1650, q: 8.5, gain: 0.4 },
          ],
          0.34
        );
        break;
      case 'air':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          188,
          [
            { freq: 560, q: 5.5, gain: 0.88 },
            { freq: 1790, q: 7.5, gain: 0.56 },
            { freq: accent === 'en-GB' ? 2460 : 1700, q: 8.5, gain: 0.34 },
          ],
          0.34
        );
        break;
      case 'ear':
        durationMs = Math.round(440 * stretch);
        playWarmGlottalFormants(
          ctx,
          durationMs / 1000,
          190,
          [
            { freq: 390, q: 5.5, gain: 0.88 },
            { freq: 2020, q: 8, gain: 0.56 },
            { freq: accent === 'en-GB' ? 2560 : 1720, q: 8.5, gain: 0.34 },
          ],
          0.34
        );
        break;
      default:
        if (key.length === 2) {
          durationMs = Math.round(470 * stretch);
          playAcousticPhonemeFallback(key[0], speed, accent).then(() => {
            setTimeout(() => {
              playAcousticPhonemeFallback(key[1], speed, accent);
            }, 55);
          });
        } else {
          durationMs = 260;
          playCrispStopBurst(ctx, 2000, 1.8, false, 0.08);
        }
    }

    setTimeout(resolve, durationMs + 45);
  });
}

// ---------- Public Phonics Audio API ----------

/**
 * Plays an isolated English phoneme.
 * Priority 1: Real human recording in /audio/ (or teacher-uploaded Cache API recording).
 * Priority 2: Server AI Phonics Teacher Voice (/api/tts/phonics, cached for instant offline replay).
 * Priority 3: Offline acoustic phoneme fallback (never alphabet letter-name TTS).
 */
export async function playPhoneme(
  rawKey: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<AudioPlaybackSource> {
  const reqId = ++activePlayRequestId;
  const key = rawKey.toLowerCase().replace(/[^a-z]/g, '');
  const primaryPath = getPhonemePrimaryPath(key);
  const candidates = getPhonemeCandidatePaths(key, accent);

  const recording = await resolveHumanRecordingBlob(candidates, primaryPath);
  if (reqId !== activePlayRequestId) return lastPlaybackReport.source;
  if (recording) {
    const ok = await playAudioBlob(
      recording.blob,
      speed,
      'human-recording',
      recording.matchedPath,
      `/${key}/`,
      accent
    );
    if (ok) return 'human-recording';
  }

  const aiBlob = await resolveAiTeacherVoiceBlob('phoneme', key, accent);
  if (reqId !== activePlayRequestId) return lastPlaybackReport.source;
  if (aiBlob) {
    const ok = await playAudioBlob(
      aiBlob,
      speed,
      'ai-teacher-voice',
      undefined,
      `/${key}/`,
      accent
    );
    if (ok) return 'ai-teacher-voice';
  }

  await playAcousticPhonemeFallback(key, speed, accent);
  return 'acoustic-fallback';
}

/**
 * Plays the alphabet LETTER NAME (e.g. "A", "M", "S") strictly for teacher contrast.
 */
export async function playLetterName(
  letter: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<AudioPlaybackSource> {
  const reqId = ++activePlayRequestId;
  const clean = letter.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1) || 'A';
  const candidates = getLetterNameCandidatePaths(clean, accent);
  const recording = await resolveHumanRecordingBlob(
    candidates,
    candidates[candidates.length - 2] ?? candidates[0]
  );
  if (reqId !== activePlayRequestId) return lastPlaybackReport.source;
  if (recording) {
    const ok = await playAudioBlob(
      recording.blob,
      speed,
      'human-recording',
      recording.matchedPath,
      `Letter ${clean}`,
      accent
    );
    if (ok) return 'human-recording';
  }

  const aiBlob = await resolveAiTeacherVoiceBlob('letter-name', clean, accent);
  if (reqId !== activePlayRequestId) return lastPlaybackReport.source;
  if (aiBlob) {
    const ok = await playAudioBlob(
      aiBlob,
      speed,
      'ai-teacher-voice',
      undefined,
      `Letter ${clean}`,
      accent
    );
    if (ok) return 'ai-teacher-voice';
  }

  await speakWithAccent(clean, speed, accent);
  return 'speech-fallback';
}

function pickPreferredEnglishVoice(accent: EnglishAccent): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const ukPreferred = [
    'Google UK English Female',
    'Google UK English Male',
    'Serena',
    'Kate',
    'Martha',
    'Libby',
    'Sonia',
    'Daniel',
    'Arthur',
  ];
  const usPreferred = [
    'Google US English',
    'Samantha',
    'Jenny',
    'Aria',
    'Ava',
    'Allison',
    'Matthew',
    'Alex',
  ];

  const preferredList = accent === 'en-GB' ? ukPreferred : usPreferred;
  for (const name of preferredList) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase().slice(0, 2))) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    voices[0]
  );
}

export interface AudioQueueItem {
  kind: 'phoneme' | 'word' | 'letter-name' | 'sentence';
  value: string;
  speed?: AudioSpeed;
  accent?: EnglishAccent;
  pauseAfterMs?: number;
  onItemStart?: (index: number, item: AudioQueueItem) => void;
  onMissingFallback?: (item: AudioQueueItem, usedSource: AudioPlaybackSource) => void;
}

const playbackQueue: AudioQueueItem[] = [];
let queueDraining = false;
let queueGeneration = 0;

export function getAudioQueueLength(): number {
  return playbackQueue.length;
}

export function clearAudioQueue(): void {
  playbackQueue.length = 0;
  queueGeneration += 1;
  queueDraining = false;
}

export function enqueueAudioQueue(
  items: AudioQueueItem[],
  options: { replace?: boolean; onComplete?: () => void } = {}
): void {
  if (options.replace) {
    stopAllAudio();
  }
  if (!items.length) {
    options.onComplete?.();
    return;
  }
  playbackQueue.push(...items);
  if (queueDraining) return;

  queueDraining = true;
  const gen = ++queueGeneration;

  (async () => {
    let idx = 0;
    try {
      while (playbackQueue.length > 0 && gen === queueGeneration) {
        const next = playbackQueue.shift()!;
        next.onItemStart?.(idx, next);
        const speed = next.speed ?? 'normal';
        const accent = next.accent ?? activeAccent;

        if (next.kind === 'phoneme') {
          const used = await playPhoneme(next.value, speed, accent);
          if (used === 'acoustic-fallback' || used === 'speech-fallback') {
            next.onMissingFallback?.(next, used);
          }
        } else if (next.kind === 'letter-name') {
          const used = await playLetterName(next.value, speed, accent);
          if (used === 'speech-fallback') {
            next.onMissingFallback?.(next, used);
          }
        } else if (next.kind === 'word') {
          await speakWord(next.value, speed, accent);
          if (lastPlaybackReport.source === 'speech-fallback') {
            next.onMissingFallback?.(next, 'speech-fallback');
          }
        } else {
          await speakText(next.value, speed, accent);
          if (lastPlaybackReport.source === 'speech-fallback') {
            next.onMissingFallback?.(next, 'speech-fallback');
          }
        }

        if (gen !== queueGeneration) break;
        const pauseMs = next.pauseAfterMs ?? 120;
        if (pauseMs > 0 && playbackQueue.length > 0) {
          await waitMs(pauseMs);
        }
        idx += 1;
      }
    } finally {
      if (gen === queueGeneration) {
        queueDraining = false;
        options.onComplete?.();
      }
    }
  })();
}

export function stopAllAudio(): void {
  clearAudioQueue();
  activeSequenceId += 1;
  activePlayRequestId += 1;
  stopActiveHtmlAudio();
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

function speakWithAccent(
  text: string,
  speed: AudioSpeed,
  accent: EnglishAccent
): Promise<void> {
  if (!isSpeechSupported()) {
    return Promise.resolve();
  }

  lastPlaybackReport = {
    source: 'speech-fallback',
    accent,
    label: text,
  };
  notifyListeners();

  return new Promise((resolve) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickPreferredEnglishVoice(accent);
      if (voice) utterance.voice = voice;
      utterance.lang = accent;
      utterance.rate = speed === 'slow' ? 0.72 : 0.9;
      utterance.pitch = 1.03;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
      setTimeout(resolve, Math.max(1800, text.length * 115));
    } catch {
      resolve();
    }
  });
}

export async function speakText(
  text: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) return;

  if (trimmed.length <= 220) {
    const reqId = ++activePlayRequestId;
    const aiBlob = await resolveAiTeacherVoiceBlob('sentence', trimmed, accent);
    if (reqId !== activePlayRequestId) return;
    if (aiBlob) {
      const ok = await playAudioBlob(
        aiBlob,
        speed,
        'ai-teacher-voice',
        undefined,
        trimmed.slice(0, 32),
        accent
      );
      if (ok) return;
    }
  }

  await speakWithAccent(trimmed, speed, accent);
}

export async function speakWord(
  word: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  const reqId = ++activePlayRequestId;
  const cleanWord = word.trim();
  if (!cleanWord) return;

  const candidates = getWordCandidatePaths(cleanWord, accent);
  const primaryPath = candidates[2] ?? candidates[0];
  const recording = await resolveHumanRecordingBlob(candidates, primaryPath);
  if (reqId !== activePlayRequestId) return;
  if (recording) {
    const ok = await playAudioBlob(
      recording.blob,
      speed,
      'human-recording',
      recording.matchedPath,
      cleanWord,
      accent
    );
    if (ok) return;
  }

  const aiBlob = await resolveAiTeacherVoiceBlob('word', cleanWord, accent);
  if (reqId !== activePlayRequestId) return;
  if (aiBlob) {
    const ok = await playAudioBlob(
      aiBlob,
      speed,
      'ai-teacher-voice',
      undefined,
      cleanWord,
      accent
    );
    if (ok) return;
  }

  await speakWithAccent(cleanWord.toLowerCase(), speed, accent);
}

export async function speakSentenceById(
  sentenceId: string,
  sentenceText: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  const reqId = ++activePlayRequestId;
  const candidates = getSentenceCandidatePaths(sentenceId, accent);
  const primaryPath = candidates[2] ?? candidates[0];
  const recording = await resolveHumanRecordingBlob(candidates, primaryPath);
  if (reqId !== activePlayRequestId) return;
  if (recording) {
    const ok = await playAudioBlob(
      recording.blob,
      speed,
      'human-recording',
      recording.matchedPath,
      sentenceText,
      accent
    );
    if (ok) return;
  }

  await speakText(sentenceText, speed, accent);
}

export async function speakStoryById(
  storyId: string,
  storyText: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  const reqId = ++activePlayRequestId;
  const candidates = getStoryCandidatePaths(storyId, accent);
  const primaryPath = candidates[2] ?? candidates[0];
  const recording = await resolveHumanRecordingBlob(candidates, primaryPath);
  if (reqId !== activePlayRequestId) return;
  if (recording) {
    const ok = await playAudioBlob(
      recording.blob,
      speed,
      'human-recording',
      recording.matchedPath,
      storyId,
      accent
    );
    if (ok) return;
  }

  await speakWithAccent(storyText, speed, accent);
}

export function speakInstruction(
  instruction: string,
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  return speakText(instruction, speed, accent);
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function playBlendingSequence(
  phonemes: string[],
  fullWord: string,
  callbacks: PlaybackCallbacks = {},
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<boolean> {
  stopAllAudio();
  const seqId = ++activeSequenceId;
  const gapMs = speed === 'slow' ? 280 : 170;

  for (let i = 0; i < phonemes.length; i++) {
    if (seqId !== activeSequenceId) return false;
    callbacks.onStep?.(i);
    await playPhoneme(phonemes[i], speed, accent);
    if (seqId !== activeSequenceId) return false;
    await waitMs(gapMs);
  }

  if (seqId !== activeSequenceId) return false;
  callbacks.onBlend?.();
  await waitMs(speed === 'slow' ? 320 : 220);

  if (seqId !== activeSequenceId) return false;
  await speakWord(fullWord, speed, accent);

  if (seqId !== activeSequenceId) return false;
  callbacks.onComplete?.();
  return true;
}

export async function playSoundInWordDemo(
  exampleWord: string,
  segments?: string[],
  speed: AudioSpeed = 'normal',
  accent: EnglishAccent = activeAccent
): Promise<void> {
  if (segments && segments.length > 1) {
    await playBlendingSequence(segments, exampleWord, {}, speed, accent);
    return;
  }
  await speakWord(exampleWord, speed, accent);
}

export function playTileTap(): void {
  if (!soundEffectsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playSuccessChime(): void {
  if (!soundEffectsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99];
  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
    gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.3);
  });
}

export function playTryAgainTone(): void {
  if (!soundEffectsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.linearRampToValueAtTime(220, now + 0.18);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}
