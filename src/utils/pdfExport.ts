// Branded A4 PDF / Worksheet Export Utility for Winkey Words
// Palette: #3979E8 (Blue), #20BFA9 (Teal), #FFD45C (Yellow), #FF806F (Coral), #A995EF (Purple)
// Preserves https://winkeywords.com branding, .no-print, .print-avoid-break, and optional RTL .urdu-text notes.

import { buildSoundButtons, getUnifiedCurriculumStages, getWordBankByStage } from '../data/phonics';
import { STAGE1_LETTERS } from '../data/phonicsData';
import { STAGE_URDU_GUIDES } from '../data/urduSupport';
import { ASSESSMENT_DOMAINS, StudentReportSummary } from './classroomStore';

export const WINKEY_PALETTE = {
  blue: '#3979E8',
  teal: '#20BFA9',
  yellow: '#FFD45C',
  coral: '#FF806F',
  purple: '#A995EF',
  ink: '#0F172A',
  muted: '#475569',
} as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapWinkeyA4Document(
  title: string,
  subtitle: string,
  bodyHtml: string,
  accentHex: string = WINKEY_PALETTE.teal
): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — Winkey Words</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: ${WINKEY_PALETTE.ink};
      background: #FFFFFF;
      margin: 0;
      padding: 20px;
      line-height: 1.5;
    }
    .sheet { max-width: 794px; margin: 0 auto; }
    .palette-bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      height: 6px;
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 14px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      border-bottom: 3px solid ${accentHex};
      padding-bottom: 12px;
      margin-bottom: 18px;
    }
    .brand {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${WINKEY_PALETTE.blue};
    }
    h1 { font-size: 23px; margin: 4px 0 3px; color: ${WINKEY_PALETTE.ink}; }
    h2 {
      font-size: 16px;
      color: ${WINKEY_PALETTE.ink};
      margin: 18px 0 8px;
      padding-bottom: 4px;
      border-bottom: 2px solid #E2E8F0;
      break-after: avoid;
    }
    .subtitle { margin: 0; font-size: 12.5px; color: ${WINKEY_PALETTE.muted}; }
    .meta-tag { font-size: 11px; font-weight: 700; color: #64748B; text-align: right; white-space: nowrap; }
    .name-row {
      display: flex;
      gap: 18px;
      font-size: 12.5px;
      font-weight: 700;
      padding: 10px 14px;
      border-radius: 10px;
      background: #F8FAFC;
      border: 1.5px solid #E2E8F0;
      margin-bottom: 16px;
    }
    .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .card {
      border: 1.5px solid #CBD5E1;
      border-radius: 12px;
      padding: 12px;
      background: #FFFFFF;
    }
    .card-teal { border-color: ${WINKEY_PALETTE.teal}; background: #F0FDFA; }
    .card-blue { border-color: ${WINKEY_PALETTE.blue}; background: #EFF6FF; }
    .card-yellow { border-color: ${WINKEY_PALETTE.yellow}; background: #FFFBEB; }
    .card-coral { border-color: ${WINKEY_PALETTE.coral}; background: #FFF5F3; }
    .card-purple { border-color: ${WINKEY_PALETTE.purple}; background: #F5F3FF; }
    .big-pattern { font-size: 28px; font-weight: 800; color: ${WINKEY_PALETTE.ink}; }
    .phoneme { font-size: 13px; font-weight: 700; color: ${WINKEY_PALETTE.teal}; }
    .word { font-size: 15px; font-weight: 800; color: ${WINKEY_PALETTE.blue}; margin-top: 4px; }
    .note { font-size: 11px; color: ${WINKEY_PALETTE.muted}; margin-top: 4px; }
    .sound-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; align-items: flex-end; }
    .sb-item { text-align: center; min-width: 24px; }
    .sb-grapheme { font-size: 18px; font-weight: 800; color: ${WINKEY_PALETTE.ink}; display: block; line-height: 1.1; }
    .sb-dot { width: 8px; height: 8px; border-radius: 999px; background: ${WINKEY_PALETTE.coral}; margin: 4px auto 0; }
    .sb-bar { height: 5px; width: 100%; border-radius: 999px; background: ${WINKEY_PALETTE.purple}; margin-top: 5px; }
    .sb-split { height: 5px; width: 100%; border-bottom: 2px dashed ${WINKEY_PALETTE.blue}; margin-top: 5px; }
    .urdu-text {
      direction: rtl;
      unicode-bidi: isolate;
      font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', system-ui, sans-serif;
      line-height: 1.9;
      text-align: right;
      color: #3B0764;
      font-size: 13px;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12.5px; }
    th, td { border: 1px solid #CBD5E1; padding: 7px 9px; text-align: left; }
    th { background: #F1F5F9; font-weight: 800; }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
    }
    .footer {
      margin-top: 22px;
      padding-top: 10px;
      border-top: 1px solid #E2E8F0;
      font-size: 10.5px;
      color: #64748B;
      display: flex;
      justify-content: space-between;
    }
    .print-toolbar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 14px;
    }
    .btn-print {
      border: 0;
      border-radius: 10px;
      padding: 9px 16px;
      font-size: 12.5px;
      font-weight: 800;
      color: #FFFFFF;
      background: ${WINKEY_PALETTE.blue};
      cursor: pointer;
    }
    .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
      .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="print-toolbar no-print">
      <button class="btn-print" onclick="window.print()">Print / Save as A4 PDF</button>
    </div>
    <div class="palette-bar">
      <div style="background:${WINKEY_PALETTE.blue}"></div>
      <div style="background:${WINKEY_PALETTE.teal}"></div>
      <div style="background:${WINKEY_PALETTE.yellow}"></div>
      <div style="background:${WINKEY_PALETTE.coral}"></div>
      <div style="background:${WINKEY_PALETTE.purple}"></div>
    </div>
    <header class="header">
      <div>
        <div class="brand">Winkey Words · winkeywords.com · Printable A4 Export</div>
        <h1>${escapeHtml(title)}</h1>
        <p class="subtitle">${escapeHtml(subtitle)}</p>
      </div>
      <div class="meta-tag">A4 Ready · ${new Date().toLocaleDateString()}</div>
    </header>
    ${bodyHtml}
    <footer class="footer">
      <span>Winkey Words — Every Word Opens a World.</span>
      <span>https://winkeywords.com</span>
    </footer>
  </div>
</body>
</html>`;
}

function renderSoundButtonsHtml(segments: string[], pattern?: string): string {
  const buttons = buildSoundButtons(segments, pattern);
  return `<div class="sound-buttons">${buttons
    .map(
      (b) => `<div class="sb-item">
        <span class="sb-grapheme">${escapeHtml(b.grapheme)}</span>
        <div class="${b.kind === 'split' ? 'sb-split' : b.kind === 'bar' ? 'sb-bar' : 'sb-dot'}"></div>
      </div>`
    )
    .join('')}</div>`;
}

function openPrintableHtml(html: string, filename: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  // Use a hidden iframe to trigger browser Print / Save as PDF without popup/window.open blockers
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.srcdoc = html;

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      URL.revokeObjectURL(url);
    }, 1500);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      cleanup();
    } catch {
      // Fallback: download HTML file cleanly if iframe printing is blocked
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      cleanup();
    }
  };

  document.body.appendChild(iframe);
}

export interface PhonicsWorksheetExportOptions {
  stage?: number;
  includeUrduNotes?: boolean;
  title?: string;
}

export function buildPhonicsWorksheetHtml(options: PhonicsWorksheetExportOptions = {}): string {
  const stage = options.stage ?? 1;
  const includeUrdu = Boolean(options.includeUrduNotes);
  const stageInfo = getUnifiedCurriculumStages().find((s) => s.stage === stage);
  const urdu = includeUrdu ? STAGE_URDU_GUIDES[stage] : undefined;
  const words = getWordBankByStage(stage).slice(0, 12);

  const stageCards =
    stage <= 1
      ? STAGE1_LETTERS.map(
          (l) => `<div class="card card-teal print-avoid-break">
            <div class="big-pattern">${escapeHtml(l.uppercase)} ${escapeHtml(l.lowercase)}</div>
            <div class="phoneme">${escapeHtml(l.phoneme)}</div>
            <div class="word">${escapeHtml(l.exampleWord)}</div>
            ${renderSoundButtonsHtml([l.phonemeKey])}
            <div class="note">${escapeHtml(l.mouthTip)}</div>
          </div>`
        ).join('')
      : words
          .map((item, idx) => {
            const toneClass = idx % 3 === 0 ? 'card-blue' : idx % 3 === 1 ? 'card-teal' : 'card-purple';
            return `<div class="card ${toneClass} print-avoid-break">
              <div class="word" style="font-size:18px;">${escapeHtml(item.word)}</div>
              ${item.segments && item.segments.length > 0 ? renderSoundButtonsHtml(item.segments) : ''}
              <div class="note">${escapeHtml(item.clue)}</div>
            </div>`;
          })
          .join('');

  const urduBlock = urdu
    ? `<div class="card card-purple print-avoid-break" style="margin-bottom:14px;">
         <div class="urdu-text"><strong>${escapeHtml(urdu.titleUr)}</strong><br/>${escapeHtml(urdu.noteUr)}</div>
       </div>`
    : '';

  return wrapWinkeyA4Document(
    options.title ?? `${stageInfo?.title ?? `Stage ${stage}`} Worksheet`,
    stageInfo?.subtitle ?? 'Sound-button decoding & classroom practice sheet',
    `<div class="name-row"><span>Student: _______________________</span><span>Class: ____________</span><span>Date: ____________</span></div>
     ${urduBlock}
     <div class="note" style="margin-bottom:10px;">
       <strong>Sound Buttons Key:</strong>
       <span style="color:${WINKEY_PALETTE.coral};font-weight:800;">● Dot</span> = 1 letter sound ·
       <span style="color:${WINKEY_PALETTE.purple};font-weight:800;">▬ Bar</span> = Digraph / Vowel Team ·
       <span style="color:${WINKEY_PALETTE.blue};font-weight:800;">- - Arc</span> = Split Digraph (Silent E)
     </div>
     <div class="grid-3">${stageCards}</div>`,
    WINKEY_PALETTE.teal
  );
}

export function buildWordListHtml(options: { stages?: number[]; title?: string } = {}): string {
  const stageList = options.stages && options.stages.length > 0 ? options.stages : [1, 3, 6, 7, 9, 13, 15];
  const sections = stageList
    .map((stage) => {
      const info = getUnifiedCurriculumStages().find((s) => s.stage === stage);
      const bank = getWordBankByStage(stage);
      const rows = bank
        .map(
          (item) =>
            `<tr><td><strong>${escapeHtml(item.word)}</strong></td><td>${escapeHtml(item.clue)}</td></tr>`
        )
        .join('');
      return `<div class="print-avoid-break">
        <h2>${escapeHtml(info?.title ?? `Stage ${stage}`)}</h2>
        <table>
          <thead><tr><th style="width:36%;">Word / Pattern</th><th>Sound / Teaching Cue</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    })
    .join('');

  return wrapWinkeyA4Document(
    options.title ?? 'Winkey Words Sequenced Word Lists (A4)',
    'Classroom dictation, blending drill, and small-group revision lists',
    sections,
    WINKEY_PALETTE.blue
  );
}

export function buildAssessmentSummaryHtml(
  report: StudentReportSummary,
  className: string,
  weakPhonemes: string[] = []
): string {
  const domainRows = ASSESSMENT_DOMAINS.map((meta) => {
    const st = report.domainStatuses[meta.id];
    const badgeColor =
      st.status === 'Mastered'
        ? '#DCFCE7;color:#166534'
        : st.status === 'Practising'
        ? '#E0F2FE;color:#0369A1'
        : st.status === 'Learning'
        ? '#FEF3C7;color:#92400E'
        : '#F1F5F9;color:#475569';
    return `<tr>
      <td><strong>${escapeHtml(meta.label)}</strong></td>
      <td><span class="badge" style="background:${badgeColor}">${escapeHtml(st.status)}</span></td>
      <td>${st.evidenceCount > 0 ? `${st.avgAccuracy}% (${st.evidenceCount} check${st.evidenceCount === 1 ? '' : 's'})` : '—'}</td>
    </tr>`;
  }).join('');

  const recCards = report.recommendations
    .map(
      (r) => `<div class="card card-yellow print-avoid-break">
        <div style="font-weight:800;font-size:13px;">${escapeHtml(r.title)}</div>
        <div class="note">${escapeHtml(r.reason)}</div>
      </div>`
    )
    .join('');

  const reviewBanner =
    weakPhonemes.length > 0
      ? `<div class="card card-coral print-avoid-break" style="margin-top:12px;">
           <strong style="font-size:13px;">Flagged Review Deck Sounds:</strong>
           <div class="word" style="color:${WINKEY_PALETTE.ink};">${escapeHtml(weakPhonemes.join(' · '))}</div>
         </div>`
      : '';

  return wrapWinkeyA4Document(
    `Assessment Summary: ${report.student.name}`,
    `${className} · Reading Level: ${report.overallReadingLevel}`,
    `<div class="grid-3 print-avoid-break">
       <div class="card card-teal">
         <div class="note">Sounds Mastered</div>
         <div class="word" style="color:${WINKEY_PALETTE.ink};">${escapeHtml(report.soundsMastered.join(', ') || 'In progress')}</div>
       </div>
       <div class="card card-coral">
         <div class="note">Needs Extra Practice</div>
         <div class="word" style="color:${WINKEY_PALETTE.ink};">${escapeHtml(report.soundsRequiringPractice.join(', ') || 'None flagged')}</div>
       </div>
       <div class="card card-purple">
         <div class="note">Lessons / Stars</div>
         <div class="word" style="color:${WINKEY_PALETTE.ink};">${report.student.completedLessons.length} Lessons · ${report.student.starsEarned} ★</div>
       </div>
     </div>
     ${reviewBanner}
     <h2>10-Domain Assessment Status</h2>
     <table class="print-avoid-break">
       <thead><tr><th>Phonics Skill Domain</th><th>Mastery Status</th><th>Evidence</th></tr></thead>
       <tbody>${domainRows}</tbody>
     </table>
     <h2>Recommended Next Practice</h2>
     <div class="grid-2">${recCards}</div>`,
    WINKEY_PALETTE.purple
  );
}

export function exportPhonicsWorksheetPdf(options: PhonicsWorksheetExportOptions = {}): void {
  const html = buildPhonicsWorksheetHtml(options);
  openPrintableHtml(html, `winkey-words-stage-${options.stage ?? 1}-worksheet.html`);
}

export function exportWordListPdf(options: { stages?: number[]; title?: string } = {}): void {
  const html = buildWordListHtml(options);
  openPrintableHtml(html, 'winkey-words-word-lists-a4.html');
}

export function exportAssessmentSummaryPdf(
  report: StudentReportSummary,
  className: string,
  weakPhonemes: string[] = []
): void {
  const safeName = report.student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const html = buildAssessmentSummaryHtml(report, className, weakPhonemes);
  openPrintableHtml(html, `winkey-words-assessment-${safeName || 'student'}-a4.html`);
}
