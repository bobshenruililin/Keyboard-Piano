# Keytone — Keyboard Piano Studio

Turn your computer keyboard into an expressive piano and composer sketchpad. Type notes like you type words: home-row keys play the scale, **Shift** (or `'`) sharpens by a semitone, **Space** sustains. Record takes, import existing MIDI, bounce WAV, and explore multiple tones — all in the browser.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints, click **Open Studio**, and play.

```bash
npm run build    # production build → dist/
npm run preview  # preview the production build
```

Deploy `dist/` to any static host (GitHub Pages, Netlify, etc.). `vite.config.ts` uses `base: './'` for relative asset paths.

## Keyboard map

| Keys | Action |
|------|--------|
| `A`–`;` | Home-row notes (around middle C) |
| `Q`–`P` | Upper register |
| `C`–`.` | Lower register |
| `Shift` or `'` | Sharp (#) — raise by one semitone |
| `Space` | Sustain pedal |
| `Z` / `X` | Octave down / up |
| `[` / `]` | Velocity softer / louder |
| `?` | Shortcut help |
| `Ctrl/⌘ + R` | Toggle record |
| `Ctrl/⌘ + Enter` | Play / pause |

Settings → Default key map lists every binding with the current octave.

## Features

- **8 instruments** — Concert Piano, Electric Piano, Reed Organ, Warm Strings, Synth Lead, Synth Bass, Celesta Bell, Ambient Pad (ADSR, filter, presence)
- **FX bus** — reverb, delay, chorus, brightness
- **On-screen piano** — pointer playable, mirrors typed notes, scale highlights, play-along guides
- **Record / playback** — transport, metronome, quantize (1/4 · 1/8 · 1/16), undo/redo
- **Piano roll** — double-click to add, drag to move, Delete to remove
- **Library** — bundled demos + A–B loop + mute-guide practice mode
- **Import / export** — load `.mid` files; export performance as MIDI or WAV
- **Theory** — live chord detection, key/mode picker, diatonic chord chips
- **Autosave** — prefs and last take in `localStorage`

## Project layout

```
src/
  audio/          AudioEngine, instruments, FX bus
  input/          KeyboardMapper + layout
  studio/         Recorder, Playback, MIDI/WAV I/O, theory, metronome
  state/          React studio context + prefs
  ui/             Landing, Studio, piano, roll, panels
  data/demos.ts   Built-in play-along pieces
public/demos/     Sample .mid files
```

## Accessibility

Keytone is designed for people who already type: modifiers (sharp / sustain) mirror typing muscle memory. The on-screen keyboard is fully operable with pointer input; keys expose ARIA labels and pressed state. Prefer desktop or tablet for the full typing layout; phones get the visual keybed and transport.

## Tech

React 19 · TypeScript · Vite · Tone.js · `@tonejs/midi`

## License

Demo melodies are traditional / original Keytone sketches for practice only.
