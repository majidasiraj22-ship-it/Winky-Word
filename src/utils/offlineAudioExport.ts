// Pure client-side WAV encoder & OfflineAudioContext phoneme renderer
// Allows teachers to download real pure-phoneme .wav audio files for offline playback on any device.

export interface OfflineAudioClipMeta {
  key: string;
  label: string;
  phoneme: string;
  fileName: string;
}

export const OFFLINE_PHONEME_CLIPS: OfflineAudioClipMeta[] = [
  { key: 'm', label: 'M (/m/ Moon)', phoneme: '/m/', fileName: 'winkey-words-m.wav' },
  { key: 's', label: 'S (/s/ Sun)', phoneme: '/s/', fileName: 'winkey-words-s.wav' },
  { key: 'f', label: 'F (/f/ Fish)', phoneme: '/f/', fileName: 'winkey-words-f.wav' },
  { key: 'a', label: 'A (/a/ Apple)', phoneme: '/a/', fileName: 'winkey-words-a.wav' },
  { key: 'p', label: 'P (/p/ Pen)', phoneme: '/p/', fileName: 'winkey-words-p.wav' },
  { key: 't', label: 'T (/t/ Tap)', phoneme: '/t/', fileName: 'winkey-words-t.wav' },
  { key: 'c', label: 'C (/k/ Cat)', phoneme: '/k/', fileName: 'winkey-words-c.wav' },
  { key: 'i', label: 'I (/i/ Igloo)', phoneme: '/i/', fileName: 'winkey-words-i.wav' },
  { key: 'n', label: 'N (/n/ Net)', phoneme: '/n/', fileName: 'winkey-words-n.wav' },
  { key: 'd', label: 'D (/d/ Dog)', phoneme: '/d/', fileName: 'winkey-words-d.wav' },
  { key: 'e', label: 'E (/e/ Egg)', phoneme: '/e/', fileName: 'winkey-words-e.wav' },
  { key: 'o', label: 'O (/o/ Octopus)', phoneme: '/o/', fileName: 'winkey-words-o.wav' },
  { key: 'u', label: 'U (/u/ Umbrella)', phoneme: '/u/', fileName: 'winkey-words-u.wav' },
  { key: 'sh', label: 'SH (/sh/ Ship)', phoneme: '/sh/', fileName: 'winkey-words-sh.wav' },
  { key: 'ch', label: 'CH (/ch/ Chip)', phoneme: '/ch/', fileName: 'winkey-words-ch.wav' },
  { key: 'th', label: 'TH (/th/ Thumb)', phoneme: '/th/', fileName: 'winkey-words-th.wav' },
];

function encodeWavFromBuffer(audioBuffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = audioBuffer.sampleRate;
  const samples = audioBuffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function renderPhonemeSpec(
  ctx: OfflineAudioContext,
  key: string,
  durationSec: number
): void {
  const sampleRate = ctx.sampleRate;
  const noiseBuffer = ctx.createBuffer(1, Math.floor(sampleRate * durationSec), sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const formantPresets: Record<string, Array<{ freq: number; q: number; gain: number }>> = {
    m: [{ freq: 270, q: 4.5, gain: 0.9 }, { freq: 960, q: 7, gain: 0.32 }],
    n: [{ freq: 280, q: 4.5, gain: 0.85 }, { freq: 1450, q: 7, gain: 0.36 }],
    a: [{ freq: 670, q: 5.5, gain: 0.88 }, { freq: 1720, q: 7.5, gain: 0.56 }],
    e: [{ freq: 530, q: 5.5, gain: 0.88 }, { freq: 1840, q: 7.5, gain: 0.56 }],
    i: [{ freq: 400, q: 5.5, gain: 0.85 }, { freq: 1990, q: 8, gain: 0.55 }],
    o: [{ freq: 575, q: 5.5, gain: 0.92 }, { freq: 860, q: 7.5, gain: 0.56 }],
    u: [{ freq: 635, q: 5.5, gain: 0.9 }, { freq: 1190, q: 7.5, gain: 0.52 }],
  };

  if (formantPresets[key]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(152, 0);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, 0);
    master.gain.linearRampToValueAtTime(0.32, 0.04);
    master.gain.setValueAtTime(0.32, durationSec - 0.08);
    master.gain.exponentialRampToValueAtTime(0.001, durationSec);

    formantPresets[key].forEach((f) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f.freq, 0);
      bp.Q.setValueAtTime(f.q, 0);
      const fg = ctx.createGain();
      fg.gain.setValueAtTime(f.gain, 0);
      osc.connect(bp);
      bp.connect(fg);
      fg.connect(master);
    });

    master.connect(ctx.destination);
    osc.start(0);
    osc.stop(durationSec);
    return;
  }

  // Fricatives & crisp bursts
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  const freqMap: Record<string, number> = {
    s: 5400,
    f: 4100,
    sh: 2800,
    th: 4900,
    p: 1300,
    t: 4100,
    c: 2150,
    d: 2900,
    ch: 3200,
  };
  bp.frequency.setValueAtTime(freqMap[key] ?? 2600, 0);
  bp.Q.setValueAtTime(2.4, 0);

  const env = ctx.createGain();
  const isStop = ['p', 't', 'c', 'd', 'ch'].includes(key);
  const soundLen = isStop ? 0.12 : durationSec - 0.04;
  env.gain.setValueAtTime(0.001, 0);
  env.gain.linearRampToValueAtTime(0.36, 0.015);
  env.gain.exponentialRampToValueAtTime(0.001, soundLen);

  noise.connect(bp);
  bp.connect(env);
  env.connect(ctx.destination);
  noise.start(0);
  noise.stop(soundLen + 0.01);
}

export async function generatePhonemeWavBlob(key: string): Promise<Blob | null> {
  if (typeof window === 'undefined' || !('OfflineAudioContext' in window)) return null;
  const sampleRate = 22050;
  const durationSec = 0.55;
  const offlineCtx = new OfflineAudioContext(1, Math.floor(sampleRate * durationSec), sampleRate);
  renderPhonemeSpec(offlineCtx, key, durationSec);
  const rendered = await offlineCtx.startRendering();
  return encodeWavFromBuffer(rendered);
}

export async function downloadPhonemeWav(clip: OfflineAudioClipMeta): Promise<boolean> {
  const blob = await generatePhonemeWavBlob(clip.key);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = clip.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export async function cacheAllPhonemeWavClips(cacheName: string): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  const cache = await window.caches.open(cacheName);
  let savedCount = 0;
  for (const clip of OFFLINE_PHONEME_CLIPS) {
    const blob = await generatePhonemeWavBlob(clip.key);
    if (blob) {
      await cache.put(
        `/offline-audio/${clip.fileName}`,
        new Response(blob, {
          headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'max-age=31536000' },
        })
      );
      savedCount += 1;
    }
  }
  return savedCount;
}
