import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  Gauge,
  Globe,
  HardDriveDownload,
  Mic,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  AUDIO_QUALITY_CRITERIA,
  AudioChecklistCriterionId,
  CORE_AUDIO_ASSET_SLOTS,
  EnglishAccent,
  PHONEMES_44_CATALOG,
  Phoneme44Entry,
} from '../../data/audioCatalog';
import {
  AudioSpeed,
  getAiCachedPhonemeCount,
  getAudioAssetStatus,
  getLastPlaybackReport,
  isAiQuotaLimited,
  isAiVoiceAvailable,
  isPhonemeAiCached,
  playBlendingSequence,
  playLetterName,
  playPhoneme,
  preloadAllAiPhonicsVoices,
  probeAudioCatalogStatus,
  removeCustomAudioRecording,
  saveCustomAudioRecording,
  speakWord,
  subscribeAudioStatus,
} from '../../utils/phonicsAudio';

const QA_STORAGE_KEY = 'winkey_words_audio_qa_v1';

type QaChecklistState = Record<string, Partial<Record<AudioChecklistCriterionId, boolean>>>;

function loadQaChecklist(): QaChecklistState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(QA_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QaChecklistState) : {};
  } catch {
    return {};
  }
}

function saveQaChecklist(state: QaChecklistState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

interface TeacherAudioControlPanelProps {
  audioSpeed: AudioSpeed;
  accent: EnglishAccent;
  onAudioSpeedChange: (speed: AudioSpeed) => void;
  onAccentChange: (accent: EnglishAccent) => void;
}

type FilterKey =
  | 'all'
  | 'missing-recording'
  | 'human-ready'
  | 'consonant'
  | 'digraph'
  | 'vowel'
  | 'qa-complete';

export const TeacherAudioControlPanel: React.FC<TeacherAudioControlPanelProps> = ({
  audioSpeed,
  accent,
  onAudioSpeedChange,
  onAccentChange,
}) => {
  const [qaState, setQaState] = useState<QaChecklistState>(() => loadQaChecklist());
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedEntry, setSelectedEntry] = useState<Phoneme44Entry>(PHONEMES_44_CATALOG[0]);
  const [scanning, setScanning] = useState(false);
  const [scanSummary, setScanSummary] = useState<{
    readyCount: number;
    missingCount: number;
    totalCount: number;
  } | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string>('');
  const [showFolderAudit, setShowFolderAudit] = useState(false);
  const [preloadingAi, setPreloadingAi] = useState(false);
  const [aiPreloadProgress, setAiPreloadProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [, setTick] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadTargetPath, setUploadTargetPath] = useState<string | null>(null);

  useEffect(() => {
    saveQaChecklist(qaState);
  }, [qaState]);

  useEffect(() => {
    const unsub = subscribeAudioStatus(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  const handleScanAssets = async () => {
    setScanning(true);
    try {
      const summary = await probeAudioCatalogStatus(accent);
      setScanSummary(summary);
    } finally {
      setScanning(false);
    }
  };

  useEffect(() => {
    handleScanAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accent]);

  const toggleCriterion = (phonemeId: string, criterionId: AudioChecklistCriterionId) => {
    setQaState((prev) => ({
      ...prev,
      [phonemeId]: {
        ...(prev[phonemeId] ?? {}),
        [criterionId]: !(prev[phonemeId]?.[criterionId] ?? false),
      },
    }));
  };

  const markAllCriteriaFor = (phonemeId: string, checked: boolean) => {
    const nextRow: Partial<Record<AudioChecklistCriterionId, boolean>> = {};
    AUDIO_QUALITY_CRITERIA.forEach((c) => {
      nextRow[c.id] = checked;
    });
    setQaState((prev) => ({ ...prev, [phonemeId]: nextRow }));
  };

  const triggerUploadFor = (targetPath: string) => {
    setUploadTargetPath(targetPath);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetPath = uploadTargetPath;
    e.target.value = '';
    if (!file || !targetPath) return;

    const ok = await saveCustomAudioRecording(targetPath, file);
    if (ok) {
      setUploadNotice(`Saved human recording "${file.name}" for ${targetPath} (offline ready).`);
      await handleScanAssets();
    } else {
      setUploadNotice('Could not cache audio file in browser storage.');
    }
  };

  const handleRemoveCustom = async (targetPath: string) => {
    await removeCustomAudioRecording(targetPath);
    setUploadNotice(`Removed custom cached recording for ${targetPath}.`);
    await handleScanAssets();
  };

  const handlePreloadAllAiVoices = async () => {
    setPreloadingAi(true);
    setAiPreloadProgress({ done: 0, total: PHONEMES_44_CATALOG.length });
    try {
      const { ready, quotaLimited } = await preloadAllAiPhonicsVoices(accent, (done, total) => {
        setAiPreloadProgress({ done, total });
      });
      if (quotaLimited) {
        setUploadNotice(
          `Cached ${ready} of ${PHONEMES_44_CATALOG.length} AI Teacher Voice clips (${accent === 'en-GB' ? 'British' : 'American'}). The Gemini Free Tier daily quota (10 requests/day) was reached for remaining sounds; cached clips, uploaded human recordings, and offline acoustic fallback still play normally.`
        );
      } else {
        setUploadNotice(
          `Generated & cached ${ready} of ${PHONEMES_44_CATALOG.length} AI Teacher Voice phoneme clips (${accent === 'en-GB' ? 'British' : 'American'}) for instant offline replay.`
        );
      }
    } finally {
      setPreloadingAi(false);
    }
  };

  const isQaComplete = (phonemeId: string): boolean =>
    AUDIO_QUALITY_CRITERIA.every((c) => Boolean(qaState[phonemeId]?.[c.id]));

  const filteredPhonemes = useMemo(() => {
    return PHONEMES_44_CATALOG.filter((entry) => {
      const status = getAudioAssetStatus(entry.audioPath);
      if (filter === 'missing-recording') return status !== 'human-recording';
      if (filter === 'human-ready') return status === 'human-recording';
      if (filter === 'consonant') {
        return entry.group === 'consonant-continuous' || entry.group === 'consonant-stop';
      }
      if (filter === 'digraph') return entry.group === 'digraph';
      if (filter === 'vowel') {
        return (
          entry.group === 'short-vowel' ||
          entry.group === 'long-vowel' ||
          entry.group === 'diphthong' ||
          entry.group === 'r-controlled'
        );
      }
      if (filter === 'qa-complete') return isQaComplete(entry.id);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, qaState, scanSummary]);

  const humanReadyPhonemeCount = PHONEMES_44_CATALOG.filter(
    (p) => getAudioAssetStatus(p.audioPath) === 'human-recording'
  ).length;
  const aiCachedPhonemeCount = getAiCachedPhonemeCount(accent);
  const aiServerReady = isAiVoiceAvailable();
  const aiQuotaLimited = isAiQuotaLimited();
  const qaCompleteCount = PHONEMES_44_CATALOG.filter((p) => isQaComplete(p.id)).length;
  const lastReport = getLastPlaybackReport();

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Top Audio Architecture & Accent Control Card */}
      <section className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
              Authentic Phonics Audio Studio · 44 English Phonemes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Teacher Audio Control Panel &amp; Pronunciation Quality Checklist
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Winkey Words prioritises real human recordings in <code className="text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">/public/audio/</code> (or teacher uploads below) first. Where a human recording has not been supplied yet, natural spoken <strong>AI Teacher Voice</strong> phonics clips (clearly labelled, never claimed as human) articulate each pure phoneme without schwa distortion and cache offline automatically.
            </p>
          </div>

          {/* Accent & Speed Controls */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#3979E8]" aria-hidden="true" />
                <span>Consistent Lesson Accent</span>
              </p>
              <div className="inline-flex p-1 rounded-xl bg-white border border-[#CBD5E1]" role="group" aria-label="English accent preference">
                <button
                  type="button"
                  onClick={() => onAccentChange('en-GB')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    accent === 'en-GB' ? 'bg-[#3979E8] text-white' : 'text-[#475569]'
                  }`}
                >
                  British (en-GB)
                </button>
                <button
                  type="button"
                  onClick={() => onAccentChange('en-US')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    accent === 'en-US' ? 'bg-[#3979E8] text-white' : 'text-[#475569]'
                  }`}
                >
                  American (en-US)
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>Playback Speed (Pitch-Preserved)</span>
              </p>
              <div className="inline-flex p-1 rounded-xl bg-white border border-[#CBD5E1]" role="group" aria-label="Audio playback speed">
                <button
                  type="button"
                  onClick={() => onAudioSpeedChange('normal')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    audioSpeed === 'normal' ? 'bg-[#0D9488] text-white' : 'text-[#475569]'
                  }`}
                >
                  Normal (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() => onAudioSpeedChange('slow')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    audioSpeed === 'slow' ? 'bg-[#0D9488] text-white' : 'text-[#475569]'
                  }`}
                >
                  Slow &amp; Clear (0.78x)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Metrics & Honest 3-Tier Audio Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
            <p className="text-xs font-bold text-[#64748B]">Human Phoneme Recordings</p>
            <p className="font-display text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
              {humanReadyPhonemeCount} / {PHONEMES_44_CATALOG.length}
            </p>
            <p className="text-xs text-[#475569] mt-0.5">
              {humanReadyPhonemeCount === 0
                ? 'Priority 1 when teacher audio files are added'
                : `${scanSummary ? scanSummary.missingCount : CORE_AUDIO_ASSET_SLOTS.length} total slots await human files`}
            </p>
          </div>

          <div className="rounded-2xl border border-[#7DD3FC] bg-[#F0F9FF] p-4">
            <p className="text-xs font-bold text-[#0369A1]">AI Teacher Voice (Offline Cache)</p>
            <p className="font-display text-2xl font-extrabold text-[#0C4A6E] mt-1 tabular-nums">
              {aiCachedPhonemeCount} / {PHONEMES_44_CATALOG.length}
            </p>
            <p className="text-xs text-[#0369A1] mt-0.5">
              {aiServerReady
                ? 'Natural spoken phonics active & auto-cached'
                : aiQuotaLimited
                ? 'Daily Free Tier limit reached — cached clips & fallback active'
                : 'Server TTS unavailable — using offline cache/fallback'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <p className="text-xs font-bold text-[#166534]">Teacher QA Verified</p>
            <p className="font-display text-2xl font-extrabold text-[#15803D] mt-1 tabular-nums">
              {qaCompleteCount} / {PHONEMES_44_CATALOG.length}
            </p>
            <p className="text-xs text-[#166534] mt-0.5">7-point phoneme quality checks passed</p>
          </div>

          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
            <p className="text-xs font-bold text-[#1D4ED8]">Last Audio Source Played</p>
            <p className="text-sm font-extrabold text-[#0F172A] mt-1 truncate">
              {lastReport.label} ·{' '}
              {lastReport.source === 'human-recording'
                ? 'Human Recording'
                : lastReport.source === 'ai-teacher-voice'
                ? 'AI Teacher Voice'
                : lastReport.source === 'acoustic-fallback'
                ? 'Acoustic Fallback'
                : 'Speech Fallback'}
            </p>
            <p className="text-xs text-[#1E40AF] mt-0.5">
              Accent: {lastReport.accent === 'en-GB' ? 'British (en-GB)' : 'American (en-US)'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePreloadAllAiVoices}
              disabled={preloadingAi || (!aiServerReady && aiCachedPhonemeCount === PHONEMES_44_CATALOG.length)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#3979E8] hover:bg-[#2557B8] disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 ${preloadingAi ? 'animate-pulse' : ''}`} aria-hidden="true" />
              <span>
                {preloadingAi && aiPreloadProgress
                  ? `Generating AI Voices (${aiPreloadProgress.done}/${aiPreloadProgress.total})...`
                  : aiCachedPhonemeCount === PHONEMES_44_CATALOG.length
                  ? `All 44 AI Phonics Cached (${accent === 'en-GB' ? 'UK' : 'US'})`
                  : aiQuotaLimited
                  ? `Sync Cached AI Clips (${aiCachedPhonemeCount}/44 · Quota Limit)`
                  : 'Generate & Cache All 44 AI Phonics Sounds'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleScanAssets}
              disabled={scanning}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{scanning ? 'Scanning /audio/ Library...' : 'Rescan Audio Library'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFolderAudit(!showFolderAudit)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs sm:text-sm font-bold text-[#0F172A] inline-flex items-center gap-2 cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
              <span>
                {showFolderAudit
                  ? 'Hide /audio/ Folder Audit'
                  : `Inspect Missing Human Files (${CORE_AUDIO_ASSET_SLOTS.length})`}
              </span>
            </button>

            <a
              href="https://www.readnaturally.com/phonics-sounds"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#0D9488] text-xs sm:text-sm font-bold text-[#0F766E] inline-flex items-center gap-1.5"
            >
              <span>Read Naturally Phonics Guide</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {uploadNotice && (
            <p role="status" className="text-xs font-bold text-[#0F766E] bg-[#CCFBF1] px-3.5 py-2 rounded-xl">
              {uploadNotice}
            </p>
          )}
        </div>
      </section>

      {/* Active Teacher Comparison & Sound Testing Stage */}
      <section className="rounded-3xl border-2 border-[#99F6E4] bg-gradient-to-br from-[#F0FDFA] via-white to-[#EFF6FF] p-6 sm:p-7 space-y-5 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
              Live Teacher Sound Comparator · {selectedEntry.groupLabel}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-0.5">
              &ldquo;{selectedEntry.grapheme}&rdquo;{' '}
              {selectedEntry.diacritic && (
                <span className="text-lg font-bold text-[#0369A1]">
                  [{selectedEntry.diacritic}]{' '}
                </span>
              )}
              — {accent === 'en-GB' ? selectedEntry.ipaUK : selectedEntry.ipaUS} · Example:{' '}
              {selectedEntry.exampleWord}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerUploadFor(selectedEntry.audioPath)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0D9488] text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>Attach Human Recording (.mp3/.wav)</span>
            </button>
            {getAudioAssetStatus(selectedEntry.audioPath) === 'human-recording' && (
              <button
                type="button"
                onClick={() => handleRemoveCustom(selectedEntry.audioPath)}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-xs font-bold text-[#B91C1C] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Upload</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl bg-white border border-[#BBF7D0] p-4 space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
              ✓ Correct Phonics Articulation
            </p>
            <p className="font-semibold text-[#0F172A]">{selectedEntry.correctDemoCue}</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#FCA5A5] p-4 space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#B91C1C]">
              ✕ Avoid Common Mistakes
            </p>
            <p className="font-semibold text-[#0F172A]">{selectedEntry.avoidCue}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => playPhoneme(selectedEntry.key, audioSpeed, accent)}
            className="btn-tactile min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Option A: Individual Phoneme ({accent === 'en-GB' ? selectedEntry.ipaUK : selectedEntry.ipaUS})</span>
          </button>

          <button
            type="button"
            onClick={() => playPhoneme(selectedEntry.key, audioSpeed, accent)}
            className="btn-tactile min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FCD34D] text-[#92400E] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={() => speakWord(selectedEntry.exampleWord, audioSpeed, accent)}
            className="btn-tactile min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#7DD3FC] text-[#0369A1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Option B: Sound in Word (&ldquo;{selectedEntry.exampleWord}&rdquo;)</span>
          </button>

          {selectedEntry.wordSegments.length > 1 && (
            <button
              type="button"
              onClick={() =>
                playBlendingSequence(
                  selectedEntry.wordSegments,
                  selectedEntry.exampleWord,
                  {},
                  audioSpeed,
                  accent
                )
              }
              className="btn-tactile min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F3E8FF] hover:bg-[#E9D5FF] border border-[#D8B4FE] text-[#6D28D9] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Phoneme → Word Blend</span>
            </button>
          )}

          {selectedEntry.letterNamePath && (
            <button
              type="button"
              onClick={() => playLetterName(selectedEntry.key, audioSpeed, accent)}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs sm:text-sm font-bold text-[#475569] cursor-pointer"
            >
              Compare Letter Name (&ldquo;{selectedEntry.key.toUpperCase()}&rdquo;)
            </button>
          )}
        </div>
      </section>

      {/* Optional Full Organized Audio Folder Audit */}
      {showFolderAudit && (
        <section className="bg-white rounded-3xl border border-[#CBD5E1] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Organised <code className="text-sm bg-[#F1F5F9] px-1.5 py-0.5 rounded">/public/audio/</code> Asset Inventory
              </h3>
              <p className="text-xs sm:text-sm text-[#475569]">
                Place genuine teacher recordings in these paths under <code className="text-xs">/public/audio/</code> (or attach a file directly using Upload). Missing recordings are flagged openly.
              </p>
            </div>
            <span className="text-xs font-bold text-[#0369A1] bg-[#E0F2FE] px-3 py-1 rounded-xl">
              <HardDriveDownload className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
              Auto-cached for offline playback
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto border border-[#E2E8F0] rounded-2xl divide-y divide-[#F1F5F9]">
            {CORE_AUDIO_ASSET_SLOTS.map((slot) => {
              const status = getAudioAssetStatus(slot.path);
              const isHuman = status === 'human-recording';
              return (
                <div
                  key={slot.id}
                  className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0F172A]">
                      {slot.label}{' '}
                      <span className="font-mono text-xs text-[#64748B]">({slot.path})</span>
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{slot.hint}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isHuman ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#166534]">
                        <Mic className="w-3 h-3" aria-hidden="true" />
                        Human Recording Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                        <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                        Missing Recording
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => triggerUploadFor(slot.path)}
                      className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] cursor-pointer"
                    >
                      Upload
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 44-Phoneme Audio Quality Checklist */}
      <section className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-[#0F172A]">
              44-Phoneme Pronunciation &amp; Audio Quality Checklist
            </h3>
            <p className="text-sm text-[#475569]">
              Listen to each phoneme and its example word, attach real teacher recordings where missing, and verify all 7 quality checks before class.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter phonemes">
            {(
              [
                { id: 'all', label: `All (${PHONEMES_44_CATALOG.length})` },
                { id: 'missing-recording', label: 'Missing Recording' },
                { id: 'human-ready', label: 'Human Ready' },
                { id: 'consonant', label: 'Consonants' },
                { id: 'digraph', label: 'Digraphs' },
                { id: 'vowel', label: 'Vowels & R-Ctrl' },
                { id: 'qa-complete', label: `QA Passed (${qaCompleteCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#E2E8F0] text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 pr-3">Phoneme</th>
                <th className="py-3 pr-3">Audio Status</th>
                <th className="py-3 pr-3">Test Sound / Word</th>
                {AUDIO_QUALITY_CRITERIA.map((c) => (
                  <th key={c.id} className="py-3 px-1.5 text-center" title={c.description}>
                    {c.shortLabel}
                  </th>
                ))}
                <th className="py-3 pl-2 text-right">Quick Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredPhonemes.map((entry) => {
                const status = getAudioAssetStatus(entry.audioPath);
                const isHuman = status === 'human-recording';
                const isAiCached = isPhonemeAiCached(entry.key, accent);
                const rowPassed = isQaComplete(entry.id);
                const isSelected = selectedEntry.id === entry.id;
                return (
                  <tr
                    key={entry.id}
                    className={isSelected ? 'bg-[#F0FDFA]/70' : 'hover:bg-[#F8FAFC]'}
                  >
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => setSelectedEntry(entry)}
                        className="text-left cursor-pointer group"
                      >
                        <p className="font-display text-base font-extrabold text-[#0F172A] group-hover:text-[#0D9488]">
                          {entry.grapheme}{' '}
                          {entry.diacritic && (
                            <span className="text-xs font-bold text-[#0369A1]">
                              [{entry.diacritic}]{' '}
                            </span>
                          )}
                          <span className="text-xs font-semibold text-[#7C3AED]">
                            {accent === 'en-GB' ? entry.ipaUK : entry.ipaUS}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          e.g. {entry.exampleWord} · Avoid: {entry.avoidCue}
                        </p>
                      </button>
                    </td>

                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        {isHuman ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                            <Mic className="w-3 h-3" aria-hidden="true" />
                            Human Recording
                          </span>
                        ) : isAiCached ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#0369A1]">
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            AI Voice Cached
                          </span>
                        ) : aiServerReady ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F9FF] border border-[#BAE6FD] px-2 py-0.5 text-[11px] font-bold text-[#0284C7]">
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            AI Voice Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                            Acoustic Fallback
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerUploadFor(entry.audioPath)}
                          className="text-[11px] font-bold text-[#3979E8] hover:underline cursor-pointer"
                        >
                          {isHuman ? 'Replace human file' : 'Upload human recording'}
                        </button>
                      </div>
                    </td>

                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEntry(entry);
                            playPhoneme(entry.key, audioSpeed, accent);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#0F766E] text-xs font-bold cursor-pointer"
                          title={`Play isolated phoneme ${entry.ipaUK}`}
                        >
                          Sound
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEntry(entry);
                            speakWord(entry.exampleWord, audioSpeed, accent);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs font-bold cursor-pointer"
                          title={`Play example word ${entry.exampleWord}`}
                        >
                          {entry.exampleWord}
                        </button>
                      </div>
                    </td>

                    {AUDIO_QUALITY_CRITERIA.map((c) => {
                      const checked = Boolean(qaState[entry.id]?.[c.id]);
                      return (
                        <td key={c.id} className="py-3 px-1.5 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCriterion(entry.id, c.id)}
                            aria-label={`${entry.grapheme}: ${c.description}`}
                            className="w-4 h-4 accent-[#0D9488] cursor-pointer"
                          />
                        </td>
                      );
                    })}

                    <td className="py-3 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => markAllCriteriaFor(entry.id, !rowPassed)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                          rowPassed
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{rowPassed ? 'Verified' : 'Verify All'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
