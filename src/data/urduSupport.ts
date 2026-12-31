// Extensible multilingual teacher support dictionary.
// Primary reading & phonics content stays 100% English (letters, phonemes, words unchanged).
// Additional local languages can be added alongside 'ur' cleanly.

export type SupportedLocaleKey = 'ur';

export interface BilingualExplanation {
  id: string;
  topic: string;
  englishTip: string;
  translations: Record<SupportedLocaleKey, string>;
}

export const TEACHER_UI_BILINGUAL: Record<
  string,
  { en: string; ur: string }
> = {
  purePhonemesBanner: {
    en: 'Always teach crisp consonant sounds without adding an extra "uh" vowel.',
    ur: 'حروفِ صحیح (consonants) کی آواز صاف پڑھائیں؛ آخر میں اضافی "اَہ / uh" نہ جوڑیں (جیسے m کو "مَہ" نہیں بلکہ ہونٹ ملا کر "ممم" بولیں)۔',
  },
  oralBlendingBanner: {
    en: 'Say each sound separately, then stretch and join them smoothly into the word.',
    ur: 'پہلے ہر آواز الگ الگ سنوائیں، پھر آہستہ آہستہ سب آوازوں کو جوڑ کر پورا لفظ پڑھائیں۔',
  },
  segmentingBanner: {
    en: 'Say the whole word slowly and tap one box for each separate sound.',
    ur: 'پورا لفظ آہستہ بولیں اور ہر الگ آواز کے لیے ایک خانہ (sound box) دبائیں یا کاؤنٹر رکھیں۔',
  },
  assessmentRule: {
    en: 'Mastery requires repeated evidence across multiple checks—one lucky score shows Practising.',
    ur: 'مہارت (Mastered) ثابت کرنے کے لیے کم از کم دو مختلف مشقوں یا ٹیسٹ میں اچھا نتیجہ ضروری ہے۔ ایک بار درست جواب پر طالب علم Practising مرحلے میں رہتا ہے۔',
  },
};

export const STAGE_URDU_GUIDES: Record<number, { titleUr: string; noteUr: string }> = {
  1: {
    titleUr: 'مرحلہ 1: حروف کی بنیادی آوازیں',
    noteUr: 'بچوں کو صرف حرف کا نام نہیں بلکہ اس کی اصل آواز سکھائیں۔ مثال: M کی آواز "ممم" ہے، "ایم" یا "مَہ" نہیں۔',
  },
  2: {
    titleUr: 'مرحلہ 2: زبانی آوازیں جوڑنا (Oral Blending)',
    noteUr: 'بغیر حروف دکھائے آوازیں جوڑ کر سنوائیں: /s/ + /u/ + /n/ = SUN۔ اس سے پڑھنے کی بنیاد مضبوط ہوتی ہے۔',
  },
  3: {
    titleUr: 'مرحلہ 3: تین حرفی الفاظ (CVC Words)',
    noteUr: 'درمیان میں مختصر واول (a, e, i, o, u) کے ساتھ تین آوازوں کو جوڑ کر لفظ بنوائیں، جیسے CAT اور PIN۔',
  },
  4: {
    titleUr: 'مرحلہ 4: لفظ کو آوازوں میں توڑنا (Segmenting)',
    noteUr: 'ہجے (spelling) سیکھنے کے لیے بچے لفظ سن کر اس کی ہر آواز کو الگ خانے میں رکھیں: MAP = /m/ /a/ /p/۔',
  },
  5: {
    titleUr: 'مرحلہ 5: مختصر واول آوازیں (Short Vowels)',
    noteUr: 'پانچوں مختصر واول آوازوں (a, e, i, o, u) کا فرق بار بار سنوا کر اور الفاظ چھانٹ کر واضح کریں۔',
  },
  6: {
    titleUr: 'مرحلہ 6: خاموش E (Silent E / Magic E)',
    noteUr: 'لفظ کے آخر میں خاموش e خود نہیں بولا جاتا، مگر پہلے واول کی آواز کو لمبا (letter name) کر دیتا ہے، جیسے KIT سے KITE۔',
  },
  7: {
    titleUr: 'مرحلہ 7: ابتدائی بلینڈز (Beginning Blends)',
    noteUr: 'شروع کے دو حروف ساتھ مل کر بولا جاتا ہے لیکن دونوں کی اپنی آواز باقی رہتی ہے، جیسے bl (black) اور fr (frog)۔',
  },
  8: {
    titleUr: 'مرحلہ 8: اختتامی بلینڈز (Ending Blends)',
    noteUr: 'لفظ کے آخر میں آنے والے دو حروف کی ملی جلی آواز، جیسے -mp (lamp) اور -nd (hand)۔',
  },
  9: {
    titleUr: 'مرحلہ 9: ڈائی گراف (Consonant Digraphs)',
    noteUr: 'دو حروف مل کر ایک بالکل نئی آواز بناتے ہیں، جیسے sh (ش)، ch (چ) اور th۔ یاد رکھیں th کی دو آوازیں ممکن ہیں (thumb اور this)۔',
  },
  10: {
    titleUr: 'مرحلہ 10: ٹرائی گراف (Trigraphs)',
    noteUr: 'تین حروف مل کر ایک آواز دیتے ہیں، جیسے igh (لمبی I کی آواز، light) اور tch (/ch/، watch)۔',
  },
  11: {
    titleUr: 'مرحلہ 11: بند سلیبل (Closed Syllables)',
    noteUr: 'جب واول کے بعد کوئی consonant آئے تو سلیبل بند ہوتا ہے اور واول کی آواز مختصر رہتی ہے، جیسے cat اور rab-bit۔',
  },
  12: {
    titleUr: 'مرحلہ 12: کھلا سلیبل (Open Syllables)',
    noteUr: 'جب سلیبل واول پر ختم ہو تو واول کی آواز لمبی ہو جاتی ہے، جیسے he، go اور ba-by کا پہلا حصہ۔',
  },
  13: {
    titleUr: 'مرحلہ 13: واول جوڑے (Vowel Teams)',
    noteUr: 'دو واول مل کر ایک آواز بناتے ہیں (جیسے ai, ee, oa)۔ کچھ جوڑوں کی ایک سے زیادہ آوازیں ہوتی ہیں، جیسے oo (moon اور book)۔',
  },
  14: {
    titleUr: 'مرحلہ 14: ڈپتھونگز (Diphthongs)',
    noteUr: 'ایک ہی سلیبل میں آواز ایک واول سے دوسرے واول کی طرف پھسلتی ہے، جیسے oi/oy (coin) اور ou/ow (cow)۔',
  },
  15: {
    titleUr: 'مرحلہ 15: R سے متاثر واول (R-Controlled Vowels)',
    noteUr: 'جب واول کے فوراً بعد r آئے تو r اس واول کی آواز بدل دیتا ہے، جیسے ar (car)، or (fork) اور er/ir/ur (bird)۔',
  },
  16: {
    titleUr: 'مرحلہ 16: سلیبل تقسیم (Syllable Division)',
    noteUr: 'بڑے الفاظ کو آسان حصوں میں بانٹ کر پڑھوائیں، جیسے sun-set اور nap-kin۔',
  },
  17: {
    titleUr: 'مرحلہ 17: سابقے (Prefixes)',
    noteUr: 'اصل لفظ کے شروع میں لگ کر معنی بدلتے ہیں، جیسے un- (نہیں/الٹ: unhappy) اور re- (دوبارہ: reread)۔',
  },
  18: {
    titleUr: 'مرحلہ 18: لاحقے (Suffixes)',
    noteUr: 'اصل لفظ کے آخر میں لگتے ہیں، جیسے -ed اور -ing۔ یاد رکھیں -ed کی تین آوازیں ہو سکتی ہیں (/id/, /d/, /t/)۔',
  },
  19: {
    titleUr: 'مرحلہ 19: اختصارات اور عام الفاظ',
    noteUr: 'دو الفاظ کو اپاسٹروفی سے جوڑنا (I’m = I am) اور ایسے عام الفاظ جو روز پڑھنے میں آتے ہیں (said, was, one)۔',
  },
  20: {
    titleUr: 'مرحلہ 20: جملے، روانی اور فہم (Fluency)',
    noteUr: 'اب بچے مختصر کہانیاں روانی سے پڑھیں اور آخر میں سوالات کے جواب دے کر سمجھنے کی جانچ کریں۔',
  },
};

export const BILINGUAL_CONCEPT_CARDS: BilingualExplanation[] = [
  {
    id: 'pure-sound',
    topic: 'Phonemes vs. Letter Names (حرف کا نام بمقابلہ آواز)',
    englishTip: 'Teach /m/ as a closed-lip hum ("mmm"), never "em" or "muh", so blending M-A-T produces MAT instead of "muh-a-tuh".',
    translations: {
      ur: 'پڑھتے وقت حرف کا انگریزی نام (ایم، ایس) نہیں بلکہ اس کی مختصر آواز سکھائیں۔ اضافی "اَہ" لگانے سے بچے الفاظ جوڑنے میں غلطی کرتے ہیں۔',
    },
  },
  {
    id: 'silent-e',
    topic: 'Why Silent E Changes Vowels (خاموش E کا اصول)',
    englishTip: 'The final e makes no sound itself, but tells the earlier vowel to say its long letter name (HOP → HOPE).',
    translations: {
      ur: 'لفظ کے آخر میں خاموش e خود آواز نہیں نکالتا، بلکہ پہلے واول کو لمبی آواز میں بدل دیتا ہے، جیسے HOP سے HOPE۔',
    },
  },
  {
    id: 'digraph-vs-blend',
    topic: 'Blends vs. Digraphs (بلینڈ اور ڈائی گراف میں فرق)',
    englishTip: 'In a blend (bl, fr) you still hear both letters; in a digraph (sh, ch, th) two letters unite into one new sound.',
    translations: {
      ur: 'بلینڈ (جیسے fr) میں دونوں حروف کی آواز الگ سنائی دیتی ہے، جبکہ ڈائی گراف (جیسے sh یا ch) میں دو حروف مل کر ایک نئی آواز بناتے ہیں۔',
    },
  },
  {
    id: 'multi-sounds',
    topic: 'Multiple Pronunciations (ایک پیٹرن کی دو آوازیں)',
    englishTip: 'Patterns like th (thumb / this), oo (moon / book), and -ed (played / jumped) have more than one common sound.',
    translations: {
      ur: 'انگریزی میں کچھ جوڑوں کی دو آوازیں ہوتی ہیں، جیسے oo (moon اور book) یا th (thumb اور this)۔ پہلے بنیادی آواز سکھائیں، پھر مثالوں سے موازنہ کروائیں۔',
    },
  },
  {
    id: 'classroom-routine',
    topic: 'Daily 10-Minute Routine (روزانہ تدریسی طریقہ)',
    englishTip: 'Follow See It → Hear It → Say It → Read It: display pattern, play pure audio, echo together, then blend into words.',
    translations: {
      ur: 'روزانہ چار آسان قدم اپنائیں: (1) دیکھیں، (2) صاف آواز سنیں، (3) مل کر بولیں، (4) الفاظ اور جملے پڑھیں۔',
    },
  },
];
