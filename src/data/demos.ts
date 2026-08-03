import { createId, type DemoSong, type NoteEvent } from '../types'

function melody(
  pairs: [number, number, number][],
): NoteEvent[] {
  return pairs.map(([midi, start, dur], i) => ({
    id: createId(`demo${i}`),
    midi,
    velocity: 0.75,
    startBeats: start,
    durationBeats: dur,
  }))
}

/** Twinkle Twinkle (simplified) */
const twinkle: NoteEvent[] = melody([
  [60, 0, 1],
  [60, 1, 1],
  [67, 2, 1],
  [67, 3, 1],
  [69, 4, 1],
  [69, 5, 1],
  [67, 6, 2],
  [65, 8, 1],
  [65, 9, 1],
  [64, 10, 1],
  [64, 11, 1],
  [62, 12, 1],
  [62, 13, 1],
  [60, 14, 2],
])

/** Ode to Joy motif */
const ode: NoteEvent[] = melody([
  [64, 0, 1],
  [64, 1, 1],
  [65, 2, 1],
  [67, 3, 1],
  [67, 4, 1],
  [65, 5, 1],
  [64, 6, 1],
  [62, 7, 1],
  [60, 8, 1],
  [60, 9, 1],
  [62, 10, 1],
  [64, 11, 1],
  [64, 12, 1.5],
  [62, 13.5, 0.5],
  [62, 14, 2],
])

/** Simple blues riff */
const blues: NoteEvent[] = melody([
  [60, 0, 0.5],
  [63, 0.5, 0.5],
  [65, 1, 0.5],
  [66, 1.5, 0.5],
  [65, 2, 0.5],
  [63, 2.5, 0.5],
  [60, 3, 1],
  [58, 4, 0.5],
  [60, 4.5, 1.5],
  [63, 6, 0.5],
  [65, 6.5, 0.5],
  [60, 7, 1],
])

/** Canon-ish arpeggio */
const canon: NoteEvent[] = melody([
  [67, 0, 0.5],
  [64, 0.5, 0.5],
  [60, 1, 0.5],
  [64, 1.5, 0.5],
  [67, 2, 0.5],
  [64, 2.5, 0.5],
  [60, 3, 0.5],
  [64, 3.5, 0.5],
  [69, 4, 0.5],
  [65, 4.5, 0.5],
  [60, 5, 0.5],
  [65, 5.5, 0.5],
  [69, 6, 0.5],
  [65, 6.5, 0.5],
  [60, 7, 0.5],
  [65, 7.5, 0.5],
  [71, 8, 0.5],
  [67, 8.5, 0.5],
  [62, 9, 0.5],
  [67, 9.5, 0.5],
  [71, 10, 0.5],
  [67, 10.5, 0.5],
  [62, 11, 0.5],
  [67, 11.5, 0.5],
  [72, 12, 0.5],
  [67, 12.5, 0.5],
  [64, 13, 0.5],
  [67, 13.5, 0.5],
  [72, 14, 2],
])

/** Pentatonic freestyle seed */
const penta: NoteEvent[] = melody([
  [60, 0, 0.5],
  [62, 0.5, 0.5],
  [64, 1, 0.5],
  [67, 1.5, 0.5],
  [69, 2, 1],
  [67, 3, 0.5],
  [64, 3.5, 0.5],
  [62, 4, 0.5],
  [60, 4.5, 1.5],
  [67, 6, 0.5],
  [69, 6.5, 0.5],
  [72, 7, 1],
  [69, 8, 0.5],
  [67, 8.5, 0.5],
  [64, 9, 2],
])

export const DEMO_SONGS: DemoSong[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Sketch',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 96,
    description: 'A gentle first play-along on the home row.',
    midiUrl: './demos/twinkle-sketch.mid',
    notes: twinkle,
  },
  {
    id: 'ode',
    title: 'Joy Motif',
    composer: 'Beethoven (adapted)',
    difficulty: 'easy',
    bpm: 108,
    description: 'The famous Ode to Joy phrase for practice.',
    midiUrl: './demos/joy-motif.mid',
    notes: ode,
  },
  {
    id: 'blues',
    title: 'Blue Keys',
    composer: 'Keytone',
    difficulty: 'medium',
    bpm: 92,
    description: 'A short blues lick — try Shift for the blue notes.',
    midiUrl: './demos/blue-keys.mid',
    notes: blues,
  },
  {
    id: 'canon',
    title: 'Arpeggio Canon',
    composer: 'Keytone',
    difficulty: 'medium',
    bpm: 100,
    description: 'Flowing broken chords across two octaves.',
    midiUrl: './demos/arpeggio-canon.mid',
    notes: canon,
  },
  {
    id: 'penta',
    title: 'Pentatonic Drift',
    composer: 'Keytone',
    difficulty: 'challenge',
    bpm: 110,
    description: 'Open pentatonic line — great for improvising over.',
    midiUrl: './demos/pentatonic-drift.mid',
    notes: penta,
  },
]
