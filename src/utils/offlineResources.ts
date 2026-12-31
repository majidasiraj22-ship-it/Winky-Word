import {
  CVC_WORDS,
  SHORT_VOWELS,
  SOUND_LIBRARY_ITEMS,
  STAGE1_LETTERS,
  STAGE_SUMMARIES,
} from '../data/phonicsData';
import {
  BEGINNING_BLENDS,
  CLOSED_SYLLABLES,
  CONSONANT_DIGRAPHS,
  CONTRACTIONS,
  DIPHTHONGS,
  ENDING_BLENDS,
  HIGH_FREQ_WORDS,
  OPEN_SYLLABLES,
  PHASE2_FLASHCARDS,
  PHASE2_STAGE_META,
  PREFIX_EXAMPLES,
  R_CONTROLLED,
  READING_LIBRARY_PASSAGES,
  SILENT_E_PAIRS,
  SUFFIX_EXAMPLES,
  SYLLABLE_DIVISION_WORDS,
  TRIGRAPHS,
  VOWEL_TEAMS,
} from '../data/phase2PhonicsData';
import {
  ASSESSMENT_DOMAINS,
  StudentReportSummary,
} from './classroomStore';

export type OfflinePackId =
  | 'flashcards'
  | 'sound-charts'
  | 'blending-exercises'
  | 'segmenting-worksheets'
  | 'worksheets'
  | 'word-lists'
  | 'reading-passages'
  | 'assessment-sheets'
  | 'lesson-instructions';

export interface OfflinePackMeta {
  id: OfflinePackId;
  title: string;
  subtitle: string;
  description: string;
  itemCountLabel: string;
  fileName: string;
  cachePath: string;
}

export const OFFLINE_CACHE_NAME = 'winkey-words-offline-resources-v1';

export const OFFLINE_PACKS: OfflinePackMeta[] = [
  {
    id: 'flashcards',
    title: 'Alphabet & Pattern Flashcards (A4)',
    subtitle: '26 Letters + Blends, Digraphs, Trigraphs & Vowel Teams',
    description:
      'Cut-out A4 classroom flashcards with large print patterns, phoneme cues, example words, and mouth articulation tips.',
    itemCountLabel: `${SOUND_LIBRARY_ITEMS.length + PHASE2_FLASHCARDS.length} A4 Flashcards`,
    fileName: 'winkey-words-alphabet-flashcards-a4.html',
    cachePath: '/offline-packs/flashcards.html',
  },
  {
    id: 'sound-charts',
    title: 'Classroom Sound Charts (A4)',
    subtitle: 'Pure Phonemes, Digraphs, Vowel Teams & Multi-Sound Chart',
    description:
      'Wall-ready A4 phonics sound reference charts covering Stage 1 pure sounds, short vowels, blends, digraphs, and multiple pronunciations.',
    itemCountLabel: '4 Printable Sound Charts',
    fileName: 'winkey-words-sound-charts-a4.html',
    cachePath: '/offline-packs/sound-charts.html',
  },
  {
    id: 'blending-exercises',
    title: 'Blending Exercises Pack (A4)',
    subtitle: 'Oral Blending, CVC Trains, Blends & Silent E Drills',
    description:
      'Guided A4 sound-joining practice strips from 3-sound CVC words up to beginning blends and Silent E contrasts.',
    itemCountLabel: '40+ Blending Exercises',
    fileName: 'winkey-words-blending-exercises-a4.html',
    cachePath: '/offline-packs/blending-exercises.html',
  },
  {
    id: 'segmenting-worksheets',
    title: 'Segmenting & Sound Boxes Sheets (A4)',
    subtitle: 'Elkonin 3-Box & 4-Box Word Mapping Worksheets',
    description:
      'Print-friendly A4 Elkonin sound box worksheets for CVC words, digraphs (one box per sound), and 4-sound blends.',
    itemCountLabel: '24 Sound Box Items',
    fileName: 'winkey-words-segmenting-worksheets-a4.html',
    cachePath: '/offline-packs/segmenting-worksheets.html',
  },
  {
    id: 'worksheets',
    title: 'Mixed Phonics Worksheets (A4)',
    subtitle: 'Silent E, Short Vowels, Syllable Split & Prefix/Suffix',
    description:
      'Write-in student practice sheets for Stage 5 Short Vowels, Stage 6 Silent E transformations, Stage 16 Syllable Split, and Stages 17–18 Affixes.',
    itemCountLabel: '4 A4 Activity Worksheets',
    fileName: 'winkey-words-phonics-worksheets-a4.html',
    cachePath: '/offline-packs/worksheets.html',
  },
  {
    id: 'word-lists',
    title: 'Systematic Word Lists (Stages 1–20)',
    subtitle: 'Decodable Word Banks, Contractions & High-Frequency Words',
    description:
      'Sequenced classroom word lists across all 20 phonics stages for dictation, board work, and small-group revision.',
    itemCountLabel: 'Stages 1–20 Word Banks',
    fileName: 'winkey-words-word-lists-a4.html',
    cachePath: '/offline-packs/word-lists.html',
  },
  {
    id: 'reading-passages',
    title: 'Decodable Reading Passages (A4)',
    subtitle: '9 Original Stories + Comprehension Questions',
    description:
      'A4 printable reading booklets covering Beginner, Intermediate, and Advanced passages with teacher answer keys.',
    itemCountLabel: `${READING_LIBRARY_PASSAGES.length} Stories + Questions`,
    fileName: 'winkey-words-reading-passages-a4.html',
    cachePath: '/offline-packs/reading-passages.html',
  },
  {
    id: 'assessment-sheets',
    title: 'Printable Assessment Check Sheets (A4)',
    subtitle: 'Teacher 1-on-1 Recording Forms for All 10 Domains',
    description:
      'A4 classroom assessment checklists with scoring boxes for letter sounds, blending, segmenting, spelling, digraphs, and reading comprehension.',
    itemCountLabel: '10-Domain Assessment Sheet',
    fileName: 'winkey-words-assessment-sheets-a4.html',
    cachePath: '/offline-packs/assessment-sheets.html',
  },
  {
    id: 'lesson-instructions',
    title: 'Teacher Lesson Guide (Stages 1–20)',
    subtitle: 'Objectives, Scripts, Multi-Sound & Urdu Teaching Notes',
    description:
      'Complete A4 teacher manual covering the 4-step routine, pure phoneme pronunciation, Stages 1–20 scripts, and Urdu classroom notes.',
    itemCountLabel: '20 Stage Lesson Plans',
    fileName: 'winkey-words-lesson-instructions-a4.html',
    cachePath: '/offline-packs/lesson-instructions.html',
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapPrintableDocument(title: string, subtitle: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} – Winkey Words A4 Printable</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0F172A; background: #FFFFFF; margin: 0; padding: 24px; line-height: 1.5; }
    .container { max-width: 794px; margin: 0 auto; }
    header { border-bottom: 3px solid #20BFA9; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
    .brand { color: #3979E8; font-weight: 800; font-size: 12px; letter-spacing: 0.05em; text-transform: uppercase; }
    h1 { font-size: 24px; margin: 4px 0 4px; color: #0F172A; }
    .subtitle { color: #475569; margin: 0; font-size: 13px; }
    h2 { font-size: 18px; color: #0F172A; margin-top: 22px; border-bottom: 1px solid #CBD5E1; padding-bottom: 5px; break-after: avoid; }
    h3 { font-size: 15px; color: #3979E8; margin-top: 14px; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
    .card { border: 1.5px solid #94A3B8; border-radius: 10px; padding: 12px; background: #F8FAFC; break-inside: avoid; }
    .pattern { font-size: 26px; font-weight: 800; color: #0F172A; }
    .phoneme { font-size: 13px; font-weight: 700; color: #20BFA9; margin-top: 2px; }
    .example { font-size: 15px; font-weight: 700; color: #3979E8; margin-top: 6px; }
    .note { font-size: 11.5px; color: #475569; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { border: 1px solid #CBD5E1; padding: 7px 9px; text-align: left; }
    th { background: #F1F5F9; font-weight: 700; }
    .story { border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 16px; margin-top: 14px; break-inside: avoid; }
    .box-row { display: flex; gap: 8px; margin-top: 8px; }
    .elkonin { width: 40px; height: 40px; border: 2px solid #0F172A; border-radius: 6px; display: inline-block; background: #FFF; }
    .blank { display: inline-block; min-width: 90px; border-bottom: 1.5px solid #334155; height: 18px; }
    .check-box { width: 15px; height: 15px; border: 1.5px solid #0F172A; display: inline-block; vertical-align: middle; margin-right: 4px; }
    .name-line { display: flex; gap: 24px; margin: 10px 0 18px; font-size: 13px; font-weight: 600; }
    .print-tip { font-size: 11px; color: #64748B; text-align: right; }
    .palette-bar { display: grid; grid-template-columns: repeat(5, 1fr); height: 5px; border-radius: 999px; overflow: hidden; margin-bottom: 12px; }
    .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
    @media print { body { padding: 0; } .no-print { display: none !important; } .print-avoid-break { break-inside: avoid; page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="palette-bar">
      <div style="background:#3979E8"></div>
      <div style="background:#20BFA9"></div>
      <div style="background:#FFD45C"></div>
      <div style="background:#FF806F"></div>
      <div style="background:#A995EF"></div>
    </div>
    <header>
      <div>
        <div class="brand">Winkey Words · Every Word Opens a World. · winkeywords.com · A4 Printable Resource</div>
        <h1>${escapeHtml(title)}</h1>
        <p class="subtitle">${escapeHtml(subtitle)}</p>
      </div>
      <div class="print-tip">A4 Ready · Save as PDF via Print</div>
    </header>
    ${bodyHtml}
  </div>
</body>
</html>`;
}

export function generateOfflinePackHtml(packId: OfflinePackId): string {
  switch (packId) {
    case 'flashcards': {
      const letterCards = SOUND_LIBRARY_ITEMS.map(
        (l) => `
          <div class="card">
            <div class="pattern">${escapeHtml(l.uppercase)} ${escapeHtml(l.lowercase)}</div>
            <div class="phoneme">${escapeHtml(l.phoneme)}</div>
            <div class="example">Word: ${escapeHtml(l.exampleWord)}</div>
            <div class="note">Cue: ${escapeHtml(l.mouthTip)}</div>
          </div>`
      ).join('');
      const phase2Cards = PHASE2_FLASHCARDS.map(
        (c) => `
          <div class="card">
            <div class="note">${escapeHtml(c.categoryLabel)}</div>
            <div class="pattern">${escapeHtml(c.pattern)}</div>
            <div class="phoneme">${escapeHtml(c.phoneme)}</div>
            <div class="example">Word: ${escapeHtml(c.exampleWord)}</div>
            <div class="note">More: ${escapeHtml(c.moreWords.join(', '))}${c.note ? ` · ${escapeHtml(c.note)}` : ''}</div>
          </div>`
      ).join('');
      return wrapPrintableDocument(
        'Alphabet & Pattern Flashcards (A4)',
        'Cut along borders for classroom wall cards or small-group flashcard drills',
        `<h2>Part 1: 26 Alphabet Letter Sound Flashcards</h2>
         <div class="grid">${letterCards}</div>
         <h2>Part 2: Phase 2 Pattern Flashcards</h2>
         <div class="grid">${phase2Cards}</div>`
      );
    }

    case 'sound-charts': {
      const chart1 = STAGE1_LETTERS.map(
        (l) => `<tr><td><strong>${escapeHtml(l.uppercase)} ${escapeHtml(l.lowercase)}</strong></td><td>${escapeHtml(l.phoneme)}</td><td>${escapeHtml(l.exampleWord)}</td><td>${escapeHtml(l.mouthTip)}</td></tr>`
      ).join('');
      const chart2 = SHORT_VOWELS.map(
        (v) => `<tr><td><strong>Short ${escapeHtml(v.vowel)}</strong></td><td>${escapeHtml(v.phoneme)}</td><td>${escapeHtml(v.anchorWord)}</td><td>${escapeHtml(v.examples.map((e) => e.word).join(', '))}</td></tr>`
      ).join('');
      const chart3 = [...CONSONANT_DIGRAPHS, ...TRIGRAPHS, ...VOWEL_TEAMS, ...DIPHTHONGS, ...R_CONTROLLED]
        .map(
          (p) => `<tr><td><strong>${escapeHtml(p.pattern)}</strong></td><td>${escapeHtml(p.phoneme)}</td><td>${escapeHtml(p.exampleWord)}</td><td>${escapeHtml(p.multiPronunciationNote ?? p.teacherTip)}</td></tr>`
        )
        .join('');
      return wrapPrintableDocument(
        'Classroom Phonics Sound Charts (A4)',
        'Desk & classroom wall reference charts for Stages 1–15',
        `<h2>Chart 1: Stage 1 Pure Consonant &amp; Vowel Phonemes</h2>
         <table><thead><tr><th>Letter</th><th>Sound</th><th>Anchor Word</th><th>Mouth Cue</th></tr></thead><tbody>${chart1}</tbody></table>
         <h2>Chart 2: Short Vowel Anchor Chart</h2>
         <table><thead><tr><th>Vowel</th><th>Sound</th><th>Anchor</th><th>Examples</th></tr></thead><tbody>${chart2}</tbody></table>
         <h2>Chart 3: Digraphs, Trigraphs, Vowel Teams &amp; R-Controlled Chart</h2>
         <table><thead><tr><th>Pattern</th><th>Primary Sound</th><th>Anchor Word</th><th>Notes / Alternate Sounds</th></tr></thead><tbody>${chart3}</tbody></table>`
      );
    }

    case 'blending-exercises': {
      const cvcRows = CVC_WORDS.map(
        (w) =>
          `<tr><td><strong>${escapeHtml(w.phonemeLabels.join('  +  '))}</strong></td><td>&rarr;</td><td><strong>${escapeHtml(w.word)}</strong></td><td>${escapeHtml(w.sentence)}</td></tr>`
      ).join('');
      const silentERows = SILENT_E_PAIRS.map(
        (p) =>
          `<tr><td>${escapeHtml(p.shortWord)}</td><td>+ silent e &rarr;</td><td><strong>${escapeHtml(p.longWord)}</strong></td><td>${escapeHtml(p.sentence)}</td></tr>`
      ).join('');
      const blendRows = [...BEGINNING_BLENDS, ...ENDING_BLENDS]
        .map(
          (b) =>
            `<tr><td><strong>${escapeHtml(b.pattern)}</strong></td><td>${escapeHtml(b.exampleWord)}</td><td>${escapeHtml(b.moreWords.join(', '))}</td></tr>`
        )
        .join('');
      return wrapPrintableDocument(
        'Blending Exercises Pack (A4)',
        'Point to each sound from left to right, then sweep your finger across to read the whole word',
        `<div class="name-line"><span>Student: ________________________</span><span>Class: ____________</span><span>Date: ____________</span></div>
         <h2>Part 1: Stage 2–3 CVC Blending Strips</h2>
         <table><thead><tr><th>Tap Each Sound</th><th>Blend</th><th>Whole Word</th><th>Read in Context</th></tr></thead><tbody>${cvcRows}</tbody></table>
         <h2>Part 2: Stage 6 Silent E Vowel Changes</h2>
         <table><thead><tr><th>Short Word</th><th>Magic E</th><th>Long Vowel Word</th><th>Practice Sentence</th></tr></thead><tbody>${silentERows}</tbody></table>
         <h2>Part 3: Stages 7–8 Consonant Blend Fluency</h2>
         <table><thead><tr><th>Blend</th><th>Key Word</th><th>More Words to Blend</th></tr></thead><tbody>${blendRows}</tbody></table>`
      );
    }

    case 'segmenting-worksheets': {
      const threeBoxWords = ['MAP', 'SUN', 'CAT', 'DOG', 'PIN', 'CUP', 'SAT', 'MAT', 'SHIP', 'CHIP', 'DUCK', 'RAIN', 'BOAT', 'COIN', 'BIRD'];
      const fourBoxWords = ['FROG', 'CLAP', 'LAMP', 'HAND', 'DRUM', 'TENT', 'DESK', 'FLAG', 'CRAB'];
      const threeHtml = threeBoxWords
        .map(
          (w) => `
            <div class="card">
              <div class="example">${escapeHtml(w)}</div>
              <div class="note">Write 1 sound per box:</div>
              <div class="box-row"><span class="elkonin"></span><span class="elkonin"></span><span class="elkonin"></span></div>
            </div>`
        )
        .join('');
      const fourHtml = fourBoxWords
        .map(
          (w) => `
            <div class="card">
              <div class="example">${escapeHtml(w)}</div>
              <div class="note">Write 1 sound per box:</div>
              <div class="box-row"><span class="elkonin"></span><span class="elkonin"></span><span class="elkonin"></span><span class="elkonin"></span></div>
            </div>`
        )
        .join('');
      return wrapPrintableDocument(
        'Segmenting & Elkonin Sound Boxes Worksheets (A4)',
        'Say the word slowly, tap one box per phoneme, and write the spelling pattern in each box',
        `<div class="name-line"><span>Student: ________________________</span><span>Class: ____________</span><span>Date: ____________</span></div>
         <h2>Section A: 3-Sound Words (CVC, Digraphs &amp; Vowel Teams)</h2>
         <div class="grid">${threeHtml}</div>
         <h2>Section B: 4-Sound Words (Beginning &amp; Ending Blends)</h2>
         <div class="grid">${fourHtml}</div>`
      );
    }

    case 'worksheets': {
      const silentEWorksheet = SILENT_E_PAIRS.slice(0, 6)
        .map(
          (p) =>
            `<tr><td>${escapeHtml(p.shortWord)}</td><td>+ silent e &rarr;</td><td><span class="blank"></span></td><td>${escapeHtml(p.sentence)}</td></tr>`
        )
        .join('');
      const syllableWorksheet = SYLLABLE_DIVISION_WORDS.map(
        (w) =>
          `<tr><td><strong>${escapeHtml(w.word)}</strong></td><td>Split syllables: <span class="blank"></span> | <span class="blank"></span></td><td>${escapeHtml(w.typeLabel)}</td></tr>`
      ).join('');
      const affixWorksheet = [...PREFIX_EXAMPLES.slice(0, 4), ...SUFFIX_EXAMPLES.slice(0, 4)]
        .map(
          (a) =>
            `<tr><td>${escapeHtml(a.kind === 'prefix' ? `${a.affix} + ${a.baseWord}` : `${a.baseWord} + ${a.affix}`)}</td><td><span class="blank"></span></td><td>${escapeHtml(a.meaning)}</td></tr>`
        )
        .join('');
      return wrapPrintableDocument(
        'Mixed Phonics Classroom Worksheets (A4)',
        'Write-in student practice sheets for Silent E, Syllable Division, Prefixes & Suffixes',
        `<div class="name-line"><span>Student: ________________________</span><span>Class: ____________</span><span>Date: ____________</span></div>
         <h2>Worksheet 1: Silent E Transformation</h2>
         <table><thead><tr><th>Short Word</th><th>Add e</th><th>Write New Word</th><th>Read Sentence</th></tr></thead><tbody>${silentEWorksheet}</tbody></table>
         <h2>Worksheet 2: Syllable Division Detective</h2>
         <table><thead><tr><th>Word</th><th>Divide into Syllables</th><th>Syllable Pattern</th></tr></thead><tbody>${syllableWorksheet}</tbody></table>
         <h2>Worksheet 3: Prefix &amp; Suffix Word Builder</h2>
         <table><thead><tr><th>Word Parts</th><th>Combined Word</th><th>Meaning Clue</th></tr></thead><tbody>${affixWorksheet}</tbody></table>`
      );
    }

    case 'word-lists': {
      const stage1Words = STAGE1_LETTERS.map((l) => `${l.uppercase}${l.lowercase}: ${l.practiceWords.join(', ')}`).join(' · ');
      const cvcList = CVC_WORDS.map((w) => w.word).join(', ');
      const shortVowelsRows = SHORT_VOWELS.map(
        (g) =>
          `<tr><td><strong>Short ${escapeHtml(g.vowel)}</strong> (${escapeHtml(g.anchorWord)})</td><td>${escapeHtml(g.phoneme)}</td><td>${escapeHtml(g.examples.map((e) => e.word).join(', '))}</td></tr>`
      ).join('');
      const silentERows = SILENT_E_PAIRS.map(
        (p) => `<tr><td>${escapeHtml(p.shortWord)}</td><td><strong>${escapeHtml(p.longWord)}</strong></td><td>${escapeHtml(p.sentence)}</td></tr>`
      ).join('');
      const patternSections = [
        { title: 'Stage 7: Beginning Blends', items: BEGINNING_BLENDS },
        { title: 'Stage 8: Ending Blends', items: ENDING_BLENDS },
        { title: 'Stage 9: Consonant Digraphs', items: CONSONANT_DIGRAPHS },
        { title: 'Stage 10: Trigraphs', items: TRIGRAPHS },
        { title: 'Stage 13: Vowel Teams', items: VOWEL_TEAMS },
        { title: 'Stage 14: Diphthongs', items: DIPHTHONGS },
        { title: 'Stage 15: R-Controlled Vowels', items: R_CONTROLLED },
      ]
        .map(
          (sec) => `
            <h2>${escapeHtml(sec.title)}</h2>
            <table>
              <thead><tr><th>Pattern</th><th>Sound</th><th>Example</th><th>Practice Words</th></tr></thead>
              <tbody>
                ${sec.items
                  .map(
                    (it) =>
                      `<tr><td><strong>${escapeHtml(it.pattern)}</strong></td><td>${escapeHtml(it.phoneme)}</td><td>${escapeHtml(it.exampleWord)}</td><td>${escapeHtml(it.moreWords.join(', '))}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
        )
        .join('');

      return wrapPrintableDocument(
        'Systematic Word Lists (Stages 1–20)',
        'Decodable word lists sequenced from single sounds to multisyllabic words and affixes',
        `<h2>Stages 1–3: Starter Sounds &amp; CVC Words</h2>
         <p><strong>Stage 1 Practice Words:</strong> ${escapeHtml(stage1Words)}</p>
         <p><strong>Stage 3 CVC Word Bank:</strong> ${escapeHtml(cvcList)}</p>
         <h2>Stage 5: Short Vowels</h2>
         <table><thead><tr><th>Vowel</th><th>Sound</th><th>Words</th></tr></thead><tbody>${shortVowelsRows}</tbody></table>
         <h2>Stage 6: Silent E Contrasts</h2>
         <table><thead><tr><th>Short Vowel Word</th><th>Silent E Long Vowel Word</th><th>Sentence</th></tr></thead><tbody>${silentERows}</tbody></table>
         ${patternSections}
         <h2>Stages 11, 12 &amp; 16: Syllable Words</h2>
         <p><strong>Closed Syllables:</strong> ${escapeHtml(CLOSED_SYLLABLES.map((w) => w.syllables.join('·')).join(', '))}</p>
         <p><strong>Open Syllables:</strong> ${escapeHtml(OPEN_SYLLABLES.map((w) => w.syllables.join('·')).join(', '))}</p>
         <p><strong>Syllable Division:</strong> ${escapeHtml(SYLLABLE_DIVISION_WORDS.map((w) => `${w.word} (${w.syllables.join(' | ')})`).join(', '))}</p>
         <h2>Stages 17–19: Prefixes, Suffixes, Contractions &amp; High-Frequency Words</h2>
         <p><strong>Prefixes:</strong> ${escapeHtml(PREFIX_EXAMPLES.map((p) => `${p.affix} + ${p.baseWord} = ${p.combinedWord}`).join('; '))}</p>
         <p><strong>Suffixes:</strong> ${escapeHtml(SUFFIX_EXAMPLES.map((s) => `${s.baseWord} + ${s.affix} = ${s.combinedWord}`).join('; '))}</p>
         <p><strong>Contractions:</strong> ${escapeHtml(CONTRACTIONS.map((c) => `${c.words.join(' ')} -> ${c.contraction}`).join('; '))}</p>
         <p><strong>High-Frequency Words:</strong> ${escapeHtml(HIGH_FREQ_WORDS.map((h) => h.word).join(', '))}</p>`
      );
    }

    case 'reading-passages': {
      const storiesHtml = READING_LIBRARY_PASSAGES.map(
        (p, idx) => `
          <div class="story">
            <div class="note">Passage ${idx + 1} · ${escapeHtml(p.levelLabel)} · ${escapeHtml(p.stagesCovered)}</div>
            <h2 style="margin-top:6px;">${escapeHtml(p.title)}</h2>
            <p class="note"><strong>Key Words:</strong> ${escapeHtml(p.keyWords.join(', '))}</p>
            ${p.sentences.map((s) => `<p style="font-size:16px;">${escapeHtml(s.text)}</p>`).join('')}
            <h3>Comprehension Check</h3>
            <ol>
              ${p.questions
                .map(
                  (q) =>
                    `<li><strong>${escapeHtml(q.question)}</strong><br/>Options: ${escapeHtml(q.options.join('  /  '))} <em>(Answer: ${escapeHtml(q.options[q.answerIndex])})</em></li>`
                )
                .join('')}
            </ol>
          </div>`
      ).join('');
      return wrapPrintableDocument(
        'Decodable Reading Passages Pack (A4)',
        '9 Original Phonics Stories with Key Words & Comprehension Questions',
        storiesHtml
      );
    }

    case 'assessment-sheets': {
      const domainRows = ASSESSMENT_DOMAINS.map(
        (d, idx) => `
          <tr>
            <td><strong>${idx + 1}. ${escapeHtml(d.label)}</strong><div class="note">${escapeHtml(d.description)}</div></td>
            <td><span class="check-box"></span>Not Started<br/><span class="check-box"></span>Learning<br/><span class="check-box"></span>Practising<br/><span class="check-box"></span>Mastered</td>
            <td>Score: ____ / ____</td>
            <td>Notes:</td>
          </tr>`
      ).join('');
      return wrapPrintableDocument(
        '10-Domain Teacher Phonics Assessment Sheet (A4)',
        'Printable oral and written recording form for individual student phonics checks',
        `<div class="name-line"><span>Student: ________________________</span><span>Class: ____________</span><span>Date: ____________</span></div>
         <p class="note"><strong>Reminder:</strong> Do not mark a skill as Mastered from a single check. Require repeated evidence across practice and assessment.</p>
         <table>
           <thead><tr><th style="width:34%;">Assessment Area</th><th style="width:24%;">Mastery Status</th><th style="width:16%;">Score</th><th>Sounds to Practise / Notes</th></tr></thead>
           <tbody>${domainRows}</tbody>
         </table>
         <h2>Quick Oral Prompt Bank</h2>
         <div class="grid-2">
           <div class="card"><strong>Stage 1 Sounds:</strong> m, s, f, a, p, t, c, i, n, d</div>
           <div class="card"><strong>CVC Blending:</strong> CAT, MAT, SAT, PIN, DOG, CUP, MAP, SUN</div>
           <div class="card"><strong>Silent E &amp; Blends:</strong> KITE, CAPE, HOPE, CLAP, FROG, LAMP</div>
           <div class="card"><strong>Digraphs &amp; Vowel Teams:</strong> SHIP, CHIP, THUMB, RAIN, BOAT, TREE</div>
         </div>`
      );
    }

    case 'lesson-instructions': {
      const phase1Notes = STAGE_SUMMARIES.map(
        (s) => `
          <div class="story">
            <h2 style="margin-top:0;">${escapeHtml(s.title)}</h2>
            <p class="note"><strong>Focus:</strong> ${escapeHtml(s.subtitle)}</p>
            <p>${escapeHtml(s.description)}</p>
          </div>`
      ).join('');
      const stage1Tips = STAGE1_LETTERS.map(
        (l) => `<tr><td><strong>${escapeHtml(l.uppercase)} ${escapeHtml(l.lowercase)}</strong></td><td>${escapeHtml(l.phoneme)}</td><td>${escapeHtml(l.exampleWord)}</td><td>${escapeHtml(l.teacherExplanation)}</td></tr>`
      ).join('');
      const phase2Notes = Object.values(PHASE2_STAGE_META)
        .sort((a, b) => a.stage - b.stage)
        .map(
          (m) => `
            <div class="story">
              <h2 style="margin-top:0;">${escapeHtml(m.title)}</h2>
              <p><strong>Learning Objective:</strong> ${escapeHtml(m.objective)}</p>
              <p><strong>Teacher Explanation:</strong> ${escapeHtml(m.teacherExplanation)}</p>
              ${m.multiSoundNote ? `<p><strong>Multiple-Sound Alert:</strong> ${escapeHtml(m.multiSoundNote)}</p>` : ''}
            </div>`
        )
        .join('');

      return wrapPrintableDocument(
        'Teacher Lesson Instructions (Stages 1–20, A4)',
        'Complete primary-school phonics teaching guide, pure phoneme cues & multi-sound notes',
        `<h2>4-Step Teaching Routine</h2>
         <p><strong>1. See It:</strong> Show the large pattern &amp; picture. <strong>2. Hear It:</strong> Model pure phonemes without &ldquo;muh&rdquo;/&ldquo;suh&rdquo;. <strong>3. Say It:</strong> Pupils repeat using the mouth tip. <strong>4. Read It:</strong> Blend into words and read decodable text.</p>
         <h2>Stage 1 Pure Phoneme Articulation Table</h2>
         <table><thead><tr><th>Letter</th><th>Sound</th><th>Example</th><th>Teacher Script</th></tr></thead><tbody>${stage1Tips}</tbody></table>
         <h2>Stages 1–5 Overview</h2>
         ${phase1Notes}
         <h2>Stages 6–20 Complete Lesson Scripts</h2>
         ${phase2Notes}`
      );
    }
  }
}

export function generateIndividualReportHtml(
  report: StudentReportSummary,
  className: string
): string {
  const domainRows = ASSESSMENT_DOMAINS.map((meta) => {
    const st = report.domainStatuses[meta.id];
    return `<tr>
      <td><strong>${escapeHtml(meta.label)}</strong></td>
      <td><strong>${escapeHtml(st.status)}</strong></td>
      <td>${st.evidenceCount > 0 ? `${st.avgAccuracy}% (${st.evidenceCount} check${st.evidenceCount === 1 ? '' : 's'})` : '—'}</td>
    </tr>`;
  }).join('');

  const recRows = report.recommendations
    .map((r) => `<li><strong>${escapeHtml(r.title)}:</strong> ${escapeHtml(r.reason)}</li>`)
    .join('');

  return wrapPrintableDocument(
    `Student Progress Report: ${report.student.name}`,
    `${className} · Reading Level: ${report.overallReadingLevel} · Generated ${new Date().toLocaleDateString()}`,
    `<div class="grid">
       <div class="card"><div class="note">Sounds Mastered</div><div class="example">${escapeHtml(report.soundsMastered.join(', ') || 'In progress')}</div></div>
       <div class="card"><div class="note">Sounds Requiring Practice</div><div class="example">${escapeHtml(report.soundsRequiringPractice.join(', ') || 'None flagged')}</div></div>
       <div class="card"><div class="note">Completed Lessons / Stars</div><div class="example">${report.student.completedLessons.length} Lessons · ${report.student.starsEarned} Stars</div></div>
     </div>
     <h2>Blending, Segmenting &amp; Reading Summary</h2>
     <table>
       <thead><tr><th>Skill Area</th><th>Status</th><th>Evidence</th></tr></thead>
       <tbody>
         <tr><td>Blending Performance</td><td><strong>${escapeHtml(report.blendingPerformance.status)}</strong></td><td>${report.blendingPerformance.evidenceCount > 0 ? `${report.blendingPerformance.accuracy}% avg` : 'Not checked'}</td></tr>
         <tr><td>Segmenting Performance</td><td><strong>${escapeHtml(report.segmentingPerformance.status)}</strong></td><td>${report.segmentingPerformance.evidenceCount > 0 ? `${report.segmentingPerformance.accuracy}% avg` : 'Not checked'}</td></tr>
         <tr><td>Words Read Correctly</td><td><strong>${report.wordsReadCorrectly.length} words</strong></td><td>${escapeHtml(report.wordsReadCorrectly.join(', ') || '—')}</td></tr>
       </tbody>
     </table>
     <h2>10-Domain Assessment Status</h2>
     <table><thead><tr><th>Phonics Skill</th><th>Status</th><th>Repeated Evidence</th></tr></thead><tbody>${domainRows}</tbody></table>
     <h2>Automatic Practice Recommendations</h2>
     <ul>${recRows}</ul>`
  );
}

export function downloadIndividualReportHtml(
  report: StudentReportSummary,
  className: string
): void {
  if (typeof window === 'undefined') return;
  const html = generateIndividualReportHtml(report, className);
  const safeName = report.student.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `winkey-words-report-${safeName || 'student'}-a4.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function isPackCachedInBrowser(cachePath: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await window.caches.open(OFFLINE_CACHE_NAME);
    const match = await cache.match(cachePath);
    return Boolean(match);
  } catch {
    return false;
  }
}

export async function getCachedPackIds(): Promise<OfflinePackId[]> {
  if (typeof window === 'undefined' || !('caches' in window)) return [];
  try {
    const results = await Promise.all(
      OFFLINE_PACKS.map(async (pack) => ((await isPackCachedInBrowser(pack.cachePath)) ? pack.id : null))
    );
    return results.filter((id): id is OfflinePackId => id !== null);
  } catch {
    return [];
  }
}

export async function savePackToBrowserCache(packId: OfflinePackId): Promise<boolean> {
  const meta = OFFLINE_PACKS.find((p) => p.id === packId);
  if (!meta) return false;
  const html = generateOfflinePackHtml(packId);
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await window.caches.open(OFFLINE_CACHE_NAME);
    const response = new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'max-age=31536000',
      },
    });
    await cache.put(meta.cachePath, response);
    return true;
  } catch {
    return false;
  }
}

export async function removePackFromBrowserCache(packId: OfflinePackId): Promise<void> {
  const meta = OFFLINE_PACKS.find((p) => p.id === packId);
  if (!meta || typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(OFFLINE_CACHE_NAME);
    await cache.delete(meta.cachePath);
  } catch {
    // ignore cache deletion error
  }
}

export function downloadPackToDevice(packId: OfflinePackId): void {
  const meta = OFFLINE_PACKS.find((p) => p.id === packId);
  if (!meta || typeof window === 'undefined') return;
  const html = generateOfflinePackHtml(packId);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = meta.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
