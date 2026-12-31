import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  HardDriveDownload,
  Languages,
  Presentation,
  Printer,
  Trash2,
  Users,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { STAGE1_LETTERS } from '../data/phonicsData';
import { PHASE2_STAGE_META } from '../data/phase2PhonicsData';
import { BILINGUAL_CONCEPT_CARDS } from '../data/urduSupport';
import { TeacherSupportLanguage } from '../utils/classroomStore';
import {
  getAudioLibrarySnapshot,
  subscribeAudioLibrary,
  syncOfflineWavCache,
} from '../utils/audioLibraryStore';
import {
  downloadPhonemeWav,
  OFFLINE_PHONEME_CLIPS,
} from '../utils/offlineAudioExport';
import {
  downloadPackToDevice,
  generateOfflinePackHtml,
  getCachedPackIds,
  OFFLINE_CACHE_NAME,
  OFFLINE_PACKS,
  OfflinePackId,
  OfflinePackMeta,
  removePackFromBrowserCache,
  savePackToBrowserCache,
} from '../utils/offlineResources';
import { exportPhonicsWorksheetPdf, exportWordListPdf } from '../utils/pdfExport';
import { AudioSpeed, playPhoneme, speakWord } from '../utils/phonicsAudio';
import { PWAInstallButton, useOnlineStatus } from './PWAInstallControls';

interface TeacherResourcesViewProps {
  audioSpeed: AudioSpeed;
  offlinePacksSaved: string[];
  supportLanguage: TeacherSupportLanguage;
  onSaveOfflinePack: (packId: string) => void;
  onRemoveOfflinePack: (packId: string) => void;
  onLaunchPresentationMode: () => void;
  onOpenTeacherHub: () => void;
  onOpenStudentReports: () => void;
  onOpenAudioStudio?: () => void;
}

type TeacherTab = 'guide' | 'stages6to20' | 'offline';

const MULTI_PRONUNCIATION_PATTERNS = [
  {
    pattern: 'th',
    sounds: 'Unvoiced /th/ (thumb, thin) vs. Voiced /TH/ (this, that, them)',
    exampleA: 'Thumb',
    exampleB: 'This',
  },
  {
    pattern: 'ch',
    sounds: 'Standard /ch/ (chip), /k/ in Greek words (school), /sh/ (chef)',
    exampleA: 'Chip',
    exampleB: 'School',
  },
  {
    pattern: 'ea',
    sounds: 'Long E /ee/ (leaf, read) vs. Short E /e/ (bread, head)',
    exampleA: 'Leaf',
    exampleB: 'Bread',
  },
  {
    pattern: 'oo',
    sounds: 'Long /oo/ (moon, zoo) vs. Short /oo/ (book, foot)',
    exampleA: 'Moon',
    exampleB: 'Book',
  },
  {
    pattern: 'ie',
    sounds: 'Long I /igh/ (pie, tie) vs. Long E /ee/ (chief, field)',
    exampleA: 'Pie',
    exampleB: 'Chief',
  },
  {
    pattern: 'ow',
    sounds: 'Diphthong /ow/ (cow, town) vs. Long O /oa/ (snow, grow)',
    exampleA: 'Cow',
    exampleB: 'Snow',
  },
  {
    pattern: '-ed',
    sounds: '/id/ (rented), /d/ (played), or /t/ (jumped)',
    exampleA: 'Played',
    exampleB: 'Jumped',
  },
  {
    pattern: '-s',
    sounds: '/s/ after unvoiced sounds (cats) vs. /z/ after voiced sounds (dogs)',
    exampleA: 'Cats',
    exampleB: 'Dogs',
  },
];

export const TeacherResourcesView: React.FC<TeacherResourcesViewProps> = ({
  audioSpeed,
  offlinePacksSaved,
  supportLanguage,
  onSaveOfflinePack,
  onRemoveOfflinePack,
  onLaunchPresentationMode,
  onOpenTeacherHub,
  onOpenStudentReports,
  onOpenAudioStudio,
}) => {
  const [activeTab, setActiveTab] = useState<TeacherTab>('offline');
  const [cachedIds, setCachedIds] = useState<OfflinePackId[]>([]);
  const [busyPackId, setBusyPackId] = useState<string | null>(null);
  const [audioCachedCount, setAudioCachedCount] = useState<number>(0);
  const [previewPack, setPreviewPack] = useState<OfflinePackMeta | null>(null);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    let mounted = true;
    getCachedPackIds().then((ids) => {
      if (mounted) {
        setCachedIds(ids);
      }
    });
    return () => {
      mounted = false;
    };
  }, [offlinePacksSaved]);

  const [audioLibrary, setAudioLibrary] = useState(() => getAudioLibrarySnapshot());

  useEffect(() => {
    const unsubscribe = subscribeAudioLibrary(() => {
      setAudioLibrary(getAudioLibrarySnapshot());
    });
    return unsubscribe;
  }, []);

  const handleSaveOffline = async (packId: OfflinePackId) => {
    setBusyPackId(packId);
    const saved = await savePackToBrowserCache(packId);
    if (saved) {
      onSaveOfflinePack(packId);
    }
    const updated = await getCachedPackIds();
    setCachedIds(updated);
    setBusyPackId(null);
  };

  const handleRemoveOffline = async (packId: OfflinePackId) => {
    setBusyPackId(packId);
    await removePackFromBrowserCache(packId);
    onRemoveOfflinePack(packId);
    const updated = await getCachedPackIds();
    setCachedIds(updated);
    setBusyPackId(null);
  };

  const handleSaveAllOffline = async () => {
    setBusyPackId('all');
    for (const pack of OFFLINE_PACKS) {
      const ok = await savePackToBrowserCache(pack.id);
      if (ok) {
        onSaveOfflinePack(pack.id);
      }
    }
    const clipsSaved = await syncOfflineWavCache(OFFLINE_CACHE_NAME);
    setAudioCachedCount(clipsSaved);
    const updated = await getCachedPackIds();
    setCachedIds(updated);
    setBusyPackId(null);
  };

  const handleCacheAudioOnly = async () => {
    setBusyPackId('audio');
    const clipsSaved = await syncOfflineWavCache(OFFLINE_CACHE_NAME);
    setAudioCachedCount(clipsSaved);
    setBusyPackId(null);
  };

  const handlePrintPreviewPdf = () => {
    const win = previewIframeRef.current?.contentWindow;
    if (win) {
      win.focus();
      win.print();
    } else {
      window.print();
    }
  };

  const phase2Stages = Object.values(PHASE2_STAGE_META).sort((a, b) => a.stage - b.stage);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#3979E8]">
            Winkey Words Printable Teacher Resources &amp; Offline Classroom Mode
          </p>
          <h1 className="text-3xl font-bold text-[#0F172A] mt-1">
            A4 Worksheets, PDF Packs, Pure Audio &amp; Teaching Guide
          </h1>
          <p className="text-base text-[#475569] mt-1 max-w-2xl">
            Print A4 classroom packs to PDF, save lessons and audio files for offline classroom days, or open the Winkey Words Teacher Classroom Hub.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={onOpenTeacherHub}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#20BFA9] hover:bg-[#179E8C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Teacher Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onLaunchPresentationMode}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3979E8] hover:bg-[#2557B8] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <span>Presentation Mode</span>
          </button>

          {onOpenAudioStudio && (
            <button
              type="button"
              onClick={onOpenAudioStudio}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#6D28D9] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Audio Studio &amp; 44-Sound QA</span>
            </button>
          )}

          <PWAInstallButton />

          <button
            type="button"
            onClick={() =>
              exportPhonicsWorksheetPdf({
                stage: 1,
                includeUrduNotes: supportLanguage === 'ur',
              })
            }
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFD45C] hover:bg-[#F5C542] text-[#0F172A] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Stage 1 PDF</span>
          </button>

          <button
            type="button"
            onClick={() => exportWordListPdf()}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FF806F] hover:bg-[#EA6957] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Word Lists PDF</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9] inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Page</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] print:hidden"
        role="tablist"
        aria-label="Teacher resource tabs"
      >
        {[
          {
            id: 'offline' as const,
            label: `Printable A4 & Offline Packs (${cachedIds.length}/${OFFLINE_PACKS.length})`,
          },
          { id: 'guide' as const, label: 'Classroom Guide & Pure Sounds' },
          { id: 'stages6to20' as const, label: 'Stages 6–20 Lesson Scripts' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0D9488] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Printable A4 PDFs, Offline Packs & Audio Downloads */}
      {activeTab === 'offline' && (
        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0D9488]">
                  <WifiOff className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isOnline
                      ? 'Online · Ready to cache A4 packs & audio for offline classroom use'
                      : 'Offline Classroom Mode Active · All cached lessons, games & packs work normally'}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  A4 Printable Resources, PDF Export &amp; Offline Classroom Packs
                </h2>
                <p className="text-sm text-[#475569] max-w-2xl">
                  Click <strong>Print / Save PDF</strong> on any pack to export a clean A4 PDF, <strong>Download File</strong> for offline sharing, or <strong>Save Offline</strong> to keep inside browser storage.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenStudentReports}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Student Report PDFs
                </button>

                <button
                  type="button"
                  disabled={busyPackId !== null}
                  onClick={handleSaveAllOffline}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <HardDriveDownload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {busyPackId === 'all'
                      ? 'Caching Offline...'
                      : cachedIds.length === OFFLINE_PACKS.length
                      ? 'All 9 Packs + Audio Cached'
                      : 'Cache All Packs Offline'}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <p className="font-bold text-[#0F766E]">Works Offline Without Internet:</p>
                <p className="text-[#475569] mt-1">
                  All 20 phonics stages, 10 games, flashcards, illustrations, {audioLibrary.humanReadyCount}/{audioLibrary.totalSlots} verified human audio files ({audioLibrary.aiCachedPhonemeCount}/{audioLibrary.totalPhonemes44} cached teacher voices), locally saved student rosters, assessments, and cached A4 packs.
                </p>
              </div>
              <div>
                <p className="font-bold text-[#B45309]">Device Voices &amp; Data Safety:</p>
                <p className="text-[#475569] mt-1">
                  Student records are stored locally on this device and are never deleted when connectivity drops. Full-word TTS uses installed OS voices.
                </p>
              </div>
            </div>
          </section>

          {/* 9 A4 Printable Packs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {OFFLINE_PACKS.map((pack) => {
              const isCached = cachedIds.includes(pack.id);
              const isBusy = busyPackId === pack.id || busyPackId === 'all';
              return (
                <div
                  key={pack.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 bg-white ${
                    isCached ? 'border-[#86EFAC]' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369A1]">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        <span>{pack.itemCountLabel}</span>
                      </span>

                      {isCached ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Offline Ready</span>
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-[#64748B]">Online / Download</span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">{pack.title}</h3>
                      <p className="text-xs font-semibold text-[#64748B] mt-0.5">{pack.subtitle}</p>
                      <p className="text-xs sm:text-sm text-[#475569] mt-2 leading-relaxed">
                        {pack.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F1F5F9]">
                    <button
                      type="button"
                      onClick={() => setPreviewPack(pack)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview / Save PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadPackToDevice(pack.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>

                    {!isCached ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveOffline(pack.id)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-[#0F766E] hover:border-[#0D9488] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <HardDriveDownload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isBusy ? 'Saving...' : 'Cache'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemoveOffline(pack.id)}
                        aria-label={`Remove ${pack.title} from offline cache`}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] text-[#64748B] hover:text-[#B91C1C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Offline Pure-Phoneme WAV Audio Files */}
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">
                  Downloadable Pure-Phoneme Audio Files (.WAV)
                </h2>
                <p className="text-sm text-[#475569] mt-0.5">
                  Download individual pure phoneme WAV clips for school projectors or media players, or cache all {OFFLINE_PHONEME_CLIPS.length} audio clips offline.
                </p>
              </div>
              <button
                type="button"
                disabled={busyPackId !== null}
                onClick={handleCacheAudioOnly}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#6D28D9] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <HardDriveDownload className="w-4 h-4" aria-hidden="true" />
                <span>
                  {busyPackId === 'audio'
                    ? 'Generating WAVs...'
                    : audioCachedCount > 0
                    ? `${audioCachedCount} WAV Clips Cached`
                    : 'Cache All 16 Audio Clips'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {OFFLINE_PHONEME_CLIPS.map((clip) => (
                <div
                  key={clip.key}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#0F172A]">
                      {clip.key.toUpperCase()}
                    </p>
                    <p className="text-xs font-semibold text-[#0D9488]">{clip.phoneme}</p>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => playPhoneme(clip.key, audioSpeed)}
                      aria-label={`Play ${clip.label}`}
                      className="p-1.5 rounded-lg bg-[#CCFBF1] text-[#0F766E] hover:bg-[#99F6E4] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPhonemeWav(clip)}
                      aria-label={`Download ${clip.fileName}`}
                      className="p-1.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Classroom Guide & Audio */}
      {activeTab === 'guide' && (
        <div className="space-y-8">
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl font-bold text-[#0F172A]">
              Winkey Words 4-Step Lesson Routine: See It. Hear It. Say It. Read It.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: '01. See It',
                  color: 'bg-[#CCFBF1] text-[#0F766E]',
                  body: 'Display the large uppercase and lowercase letter or spelling pattern alongside the picture flashcard (such as M with Moon).',
                },
                {
                  step: '02. Hear It',
                  color: 'bg-[#E0F2FE] text-[#0369A1]',
                  body: 'Play the pure phoneme sound (/m/) two or three times so students hear the clean consonant without an added "uh".',
                },
                {
                  step: '03. Say It',
                  color: 'bg-[#FEF3C7] text-[#B45309]',
                  body: 'Guide the class with the mouth cue (lips pressed together, humming mmm) and have pupils echo the sound together.',
                },
                {
                  step: '04. Read It',
                  color: 'bg-[#F3E8FF] text-[#6D28D9]',
                  body: 'Move straight into blending familiar sounds into words (MAT, MAP, KITE, BOAT) and reading decodable passages.',
                },
              ].map((item) => (
                <div key={item.step} className="rounded-2xl border border-[#E2E8F0] p-5 bg-[#F8FAFC] space-y-2">
                  <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${item.color}`}>
                    {item.step}
                  </span>
                  <p className="text-sm text-[#334155] leading-relaxed pt-1">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          {supportLanguage === 'ur' && (
            <section className="bg-white rounded-3xl border border-[#DDD6FE] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-[#6D28D9] font-bold text-sm">
                <Languages className="w-5 h-5" aria-hidden="true" />
                <span>Urdu Classroom Teaching Explanations (اردو رہنمائی)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BILINGUAL_CONCEPT_CARDS.slice(0, 4).map((c) => (
                  <div key={c.id} className="rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] p-4 space-y-2">
                    <p className="text-sm font-bold text-[#0F172A]">{c.topic}</p>
                    <p dir="rtl" lang="ur" className="urdu-text text-sm text-[#3B0764] text-right leading-relaxed">
                      {c.translations.ur}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Pure Phonemes Reference Table */}
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  Stage 1 Sound Reference: Pure Phonemes (No &ldquo;muh&rdquo; or &ldquo;suh&rdquo;)
                </h2>
                <p className="text-sm text-[#475569] mt-1">
                  Tap any sound button below to test and model the crisp phoneme before class. Winkey Words uses human recordings first when supplied, natural AI Teacher Voice phonemes cached for offline sessions, and acoustic synthesis if completely offline without cache.
                </p>
              </div>
              <a
                href="https://www.readnaturally.com/phonics-sounds"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#0D9488] text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5 print:hidden"
              >
                <span>Read Naturally Reference</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold text-[#64748B]">
                    <th className="py-3 pr-4">Letter</th>
                    <th className="py-3 pr-4">Pure Sound</th>
                    <th className="py-3 pr-4">Example</th>
                    <th className="py-3 pr-4">Mouth Cue for Pupils</th>
                    <th className="py-3 text-right print:hidden">Test Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-sm">
                  {STAGE1_LETTERS.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 pr-4 font-display text-lg font-extrabold text-[#0F172A]">
                        {item.uppercase} {item.lowercase}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-[#0D9488]">{item.phoneme}</td>
                      <td className="py-3.5 pr-4 font-semibold text-[#0F172A]">{item.exampleWord}</td>
                      <td className="py-3.5 pr-4 text-[#475569]">{item.mouthTip}</td>
                      <td className="py-3.5 text-right print:hidden">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playPhoneme(item.phonemeKey, audioSpeed)}
                            className="px-3 py-1.5 rounded-lg bg-[#CCFBF1] text-[#0F766E] font-semibold text-xs hover:bg-[#99F6E4] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{item.phoneme}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => speakWord(item.exampleWord, audioSpeed)}
                            className="px-3 py-1.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] font-semibold text-xs hover:bg-[#BAE6FD] cursor-pointer"
                          >
                            {item.exampleWord}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Multiple Pronunciations Guide */}
          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">
                Spelling Patterns with More Than One Sound
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                In Stages 9–18, pupils meet English spellings that carry two common pronunciations. Introduce the primary sound first, then compare both examples side by side.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-bold text-[#64748B]">
                    <th className="py-3 pr-4">Pattern</th>
                    <th className="py-3 pr-4">Sounds &amp; When to Expect Each</th>
                    <th className="py-3 text-right print:hidden">Listen &amp; Compare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-sm">
                  {MULTI_PRONUNCIATION_PATTERNS.map((row) => (
                    <tr key={row.pattern}>
                      <td className="py-3.5 pr-4 font-display text-lg font-extrabold text-[#7C3AED]">
                        {row.pattern}
                      </td>
                      <td className="py-3.5 pr-4 text-[#334155]">{row.sounds}</td>
                      <td className="py-3.5 text-right print:hidden">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakWord(row.exampleA, audioSpeed)}
                            className="px-3 py-1.5 rounded-lg bg-[#CCFBF1] text-[#0F766E] font-semibold text-xs hover:bg-[#99F6E4] cursor-pointer"
                          >
                            {row.exampleA}
                          </button>
                          <button
                            type="button"
                            onClick={() => speakWord(row.exampleB, audioSpeed)}
                            className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] text-[#B45309] font-semibold text-xs hover:bg-[#FDE68A] cursor-pointer"
                          >
                            {row.exampleB}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Stages 6-20 Lesson Scripts */}
      {activeTab === 'stages6to20' && (
        <section className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">Stages 6–20 Systematic Lesson Guide</h2>
              <p className="text-sm text-[#475569] mt-1">
                Objectives, classroom explanations, and multiple-pronunciation notes for every advanced stage.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSaveOffline('lesson-instructions')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <HardDriveDownload className="w-4 h-4" aria-hidden="true" />
              <span>Save Lesson Guide Offline</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {phase2Stages.map((meta) => (
              <div
                key={meta.stage}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#0D9488]">
                    Stage {meta.stage}
                  </span>
                  <span className="text-xs font-medium text-[#64748B]">
                    {meta.assessment.length} Check Questions
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {meta.title.replace(`Stage ${meta.stage}: `, '')}
                </h3>
                <p className="text-sm text-[#0369A1] font-medium">
                  <strong>Objective:</strong> {meta.objective}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed">{meta.teacherExplanation}</p>
                {meta.multiSoundNote && (
                  <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-3.5 py-2.5 text-xs font-semibold text-[#92400E]">
                    {meta.multiSoundNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* In-App Preview & A4 PDF Print Modal */}
      {previewPack && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offline-preview-title"
        >
          <div className="bg-white rounded-3xl border border-[#E2E8F0] w-full max-w-4xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 id="offline-preview-title" className="text-lg font-bold text-[#0F172A]">
                  {previewPack.title}
                </h3>
                <p className="text-xs text-[#64748B]">{previewPack.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPreviewPdf}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print / Save as PDF (A4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadPackToDevice(previewPack.id)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0D9488] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPack(null)}
                  aria-label="Close preview"
                  className="min-w-[38px] min-h-[38px] rounded-xl border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <iframe
              ref={previewIframeRef}
              title={previewPack.title}
              srcDoc={generateOfflinePackHtml(previewPack.id)}
              className="flex-1 w-full bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};
