# Winky Word

![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS%20%7C%20Tablet-blue)
![Offline](https://img.shields.io/badge/mode-Offline--First-brightgreen)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

**Winky Word** is an offline-first, classroom-ready synthetic phonics teaching app built for teachers, tutors, and small-group instruction. Designed with large touch targets, high-contrast typography, landscape tablet support, and a distraction-free **Presentation Mode**, it makes whole-class phonics drills simple and engaging.

---

## Features

- **Sound & Action Explorer:** Interactive grapheme cards for single letters, consonant digraphs, vowel digraphs, and tricky words—paired with pure human phoneme audio and optional stroke-order previews.
- **Presentation Mode:** Hides navigation chrome for clean projection on classroom TVs or interactive whiteboards, with a collapsible **Teacher Notes** drawer (articulation tips, action cues, and common confusions).
- **Blending & Segmenting Board:** Tap-to-reveal phoneme tiles featuring sound buttons and digraph blending arcs. Toggle smoothly between *sound-by-sound* and *whole-word* reveal.
- **Flashcard & Quick-Drill Deck:** Randomized or mastery-weighted review decks with quick swipe/tap gestures, pace indicators, and "Needs Review" flagging.
- **Decodable Prompts & Dictation:** Practice phrases and words restricted to unlocked graphemes, plus a teacher dictation view.
- **Offline-First & Private:** All phonics decks, audio files, and local class/group progress work completely offline with zero cloud PII required.
- **Data-Driven Curriculum:** Easily reorder sound groups, add custom word lists, or swap regional pronunciation packs via JSON.

---

## Project Structure

```text
Winky-Word/
├── assets/
│   ├── audio/          # Pure phoneme MP3s (e.g., s.mp3, a.mp3, sh.mp3)
│   └── curriculum/     # JSON sound groups, word lists, and teacher notes
├── src/
│   ├── models/         # Grapheme, PhonicsGroup, WordItem, LessonSession
│   ├── services/       # Low-latency audio playback & local storage
│   └── screens/        # Group Selector, Presentation View, Blending Board
└── README.md
