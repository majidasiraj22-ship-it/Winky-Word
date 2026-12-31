# Winkey Words Authentic Human Audio Library

Place real, human-recorded English phonics audio files (`.mp3`, `.wav`, `.ogg`, or `.m4a`) inside this `/public/audio/` directory using the folder structure below.

> **Important:** Never place robotic/synthetic files here or mark synthesized audio as human-recorded. Winkey Words checks each path cleanly at runtime: when a genuine recording is present here (or uploaded by a teacher in the Teacher Audio Control Panel), Winkey Words plays the real human voice directly and displays **Human Recording Active**. Where a file has not been recorded yet, Winkey Words honestly reports **Missing Recording** in the Teacher Audio Studio and uses a clearly labelled temporary acoustic/voice fallback.

## Folder Structure

```text
/public/audio/
  /letter-names/   letter-a.mp3 ... letter-z.mp3
  /phonemes/       phoneme-m.mp3, phoneme-s.mp3, phoneme-f.mp3, phoneme-n.mp3, phoneme-r.mp3, ...
  /vowels/         short-a.mp3, short-e.mp3, short-i.mp3, short-o.mp3, short-u.mp3,
                   long-a.mp3, long-e.mp3, long-i.mp3, long-o.mp3, long-u.mp3,
                   oo-long.mp3, oo-short.mp3, oi.mp3, ou.mp3, ar.mp3, or.mp3, er.mp3, air.mp3, ear.mp3
  /digraphs/       digraph-sh.mp3, digraph-ch.mp3, digraph-th.mp3, digraph-th-voiced.mp3,
                   digraph-wh.mp3, digraph-ph.mp3, digraph-ng.mp3, digraph-zh.mp3
  /blends/         blend-bl.mp3, blend-cl.mp3, blend-st.mp3, ...
  /words/          word-cat.mp3, word-sun.mp3, word-moon.mp3, ...
  /sentences/      sentence-1.mp3, ...
  /stories/        story-1.mp3 ... story-9.mp3
```

## Accent-Specific Recordings (Optional)

To maintain 100% consistent British English (`en-GB`) or American English (`en-US`) pronunciation across lessons, you can place accent-specific recordings inside:

- `/public/audio/en-GB/<category>/<file>.mp3`
- `/public/audio/en-US/<category>/<file>.mp3`

Winkey Words checks the selected accent subfolder first (e.g. `/audio/en-GB/vowels/short-o.mp3`) and falls back to the shared folder (`/audio/vowels/short-o.mp3`).

## Recording Guidelines for Phonics Teachers & Voice Artists

1. **Continuous Consonants (`/m/`, `/s/`, `/f/`, `/n/`, `/l/`, `/r/`, `/v/`, `/z/`, `/sh/`, `/th/`, `/ng/`)**: Hold cleanly for ~0.6s with zero trailing `"uh"` (`mmm`, `sss`, `fff`, never `"muh"`, `"suh"`, `"fuh"`).
2. **Stop Consonants (`/p/`, `/t/`, `/k/`, `/b/`, `/d/`, `/g/`)**: Release cleanly and quietly without adding `"uh"` (`"p"`, not `"puh"`).
3. **Vowels**: Keep short vowels crisp and distinct (`/æ/`, `/ɛ/`, `/ɪ/`, `/ɒ/` UK or `/ɑ/` US, `/ʌ/`).
4. **Volume & Quality**: Normalize to `-16 LUFS` / `-1 dBFS` peak, trim leading/trailing silence, and export 44.1 kHz mono `.mp3` (128–192 kbps) or `.wav`.
