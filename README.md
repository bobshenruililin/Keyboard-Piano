# Keytone — Typealong

**Type the song. Hear the music.**

Keytone turns melodies into paragraphs of keyboard characters. Each character is a key on your computer keyboard; typing it plays the note. The paragraph does not need to mean anything as language — it is a fingering script for your hands.

## Two modes

| Mode | What it is |
|------|------------|
| **Typealong** (primary) | Pick or upload a song → type the paragraph → hear the melody |
| **Free play** | Open piano studio for composers (record, MIDI I/O, theory, tones) |

## Quick start

```bash
npm install
npm run dev
```

Click **Play a song**, pick a catalog track (or upload a `.mid`), and type the highlighted characters.

```bash
npm run build
npm run preview
```

## How the paragraph works

- Keys map to notes (home row `A`–`;` around middle C, plus upper/lower rows).
- **lowercase** = natural note on that key.
- **UPPERCASE** = same key with **Shift** held (sharp / +1 semitone).
- Spaces are rests (auto-skipped). Wrong key = miss; stay on the character until correct.

Example idea: C D D♯ E might become something like `asDf` depending on the layout.

## Song library

- Searchable built-in catalog (folk, classical motifs, technique drills).
- **Upload MIDI** — melody is extracted (highest note per onset) and converted to a paragraph.
- There is no “Google any commercial song” API; upload + catalog is the honest v1. A `SongSource` interface is ready for a future MIDI-search provider.

## Free play (composer studio)

From the landing page or Typealong, open **Free play** for:

- Live keyboard piano + on-screen keybed
- 8 instruments + FX
- Record / piano roll / metronome / quantize
- MIDI import-export and WAV bounce
- Theory helpers

## Project layout

```
src/
  typealong/     extractMelody, notesToParagraph, engine, catalog, SongSource
  ui/typealong/  Song picker, run screen, results
  audio/         Tone.js engine (shared)
  input/         Keyboard layout (shared)
  studio/        Free-play DAW modules
  ui/            Landing + Free play studio
```

## Tech

React 19 · TypeScript · Vite · Tone.js · `@tonejs/midi`
