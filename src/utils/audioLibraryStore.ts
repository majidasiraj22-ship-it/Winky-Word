// Strictly typed Audio Library Store facade for Winkey Words
// Wraps phoneme/word inventory, browser Cache API offline audio storage, teacher uploads,
// and playback queue status from phonicsAudio.ts & audioCatalog.ts.

import {
  CORE_AUDIO_ASSET_SLOTS,
  EnglishAccent,
  PHONEMES_44_CATALOG,
} from '../data/audioCatalog';
import {
  cacheAllPhonemeWavClips,
  OFFLINE_PHONEME_CLIPS,
} from './offlineAudioExport';
import {
  AudioAssetStatus,
  AudioPlaybackReport,
  AudioQueueItem,
  clearAudioQueue,
  enqueueAudioQueue,
  getAiCachedPhonemeCount,
  getAiQuotaRetryAfterSeconds,
  getAudioAccent,
  getAudioAssetStatus,
  getAudioQueueLength,
  getLastPlaybackReport,
  isAiQuotaLimited,
  isAiVoiceAvailable,
  preloadEssentialPhonicsAudio,
  refreshAudioInventory,
  removeCustomAudioRecording,
  saveCustomAudioRecording,
  subscribeAudioStatus,
} from './phonicsAudio';

export interface AudioLibrarySnapshot {
  accent: EnglishAccent;
  totalSlots: number;
  humanReadyCount: number;
  aiCachedPhonemeCount: number;
  totalPhonemes44: number;
  offlineWavClipCount: number;
  aiVoiceAvailable: boolean;
  aiQuotaLimited: boolean;
  aiQuotaRetryAfterSeconds: number;
  queueLength: number;
  lastPlayback: AudioPlaybackReport;
  slotStatuses: Record<string, AudioAssetStatus>;
}

export function getAudioLibrarySnapshot(
  accent: EnglishAccent = getAudioAccent()
): AudioLibrarySnapshot {
  const slotStatuses: Record<string, AudioAssetStatus> = {};
  let humanReadyCount = 0;

  for (const slot of CORE_AUDIO_ASSET_SLOTS) {
    const status = getAudioAssetStatus(slot.path);
    slotStatuses[slot.path] = status;
    if (status === 'human-recording') {
      humanReadyCount += 1;
    }
  }

  return {
    accent,
    totalSlots: CORE_AUDIO_ASSET_SLOTS.length,
    humanReadyCount,
    aiCachedPhonemeCount: getAiCachedPhonemeCount(accent),
    totalPhonemes44: PHONEMES_44_CATALOG.length,
    offlineWavClipCount: OFFLINE_PHONEME_CLIPS.length,
    aiVoiceAvailable: isAiVoiceAvailable(),
    aiQuotaLimited: isAiQuotaLimited(),
    aiQuotaRetryAfterSeconds: getAiQuotaRetryAfterSeconds(),
    queueLength: getAudioQueueLength(),
    lastPlayback: getLastPlaybackReport(),
    slotStatuses,
  };
}

export function subscribeAudioLibrary(listener: () => void): () => void {
  return subscribeAudioStatus(listener);
}

export async function preloadEssentialLibrary(
  accent: EnglishAccent = getAudioAccent()
): Promise<AudioLibrarySnapshot> {
  await preloadEssentialPhonicsAudio(accent);
  return getAudioLibrarySnapshot(accent);
}

export async function refreshLibraryInventory(
  accent: EnglishAccent = getAudioAccent()
): Promise<AudioLibrarySnapshot> {
  await refreshAudioInventory(accent);
  return getAudioLibrarySnapshot(accent);
}

export async function attachHumanRecording(
  targetPath: string,
  file: Blob
): Promise<boolean> {
  return saveCustomAudioRecording(targetPath, file);
}

export async function removeHumanRecording(targetPath: string): Promise<void> {
  return removeCustomAudioRecording(targetPath);
}

export async function syncOfflineWavCache(cacheName: string): Promise<number> {
  return cacheAllPhonemeWavClips(cacheName);
}

export { clearAudioQueue, enqueueAudioQueue };
export type { AudioQueueItem };
