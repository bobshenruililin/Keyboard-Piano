import { createId, type NoteEvent } from '../types'

export type SongDifficulty = 'easy' | 'medium' | 'challenge'

export interface CatalogSong {
  id: string
  title: string
  composer: string
  difficulty: SongDifficulty
  bpm: number
  tags: string[]
  description: string
  /** Prefer midiUrl when present */
  midiUrl?: string
  notes?: NoteEvent[]
}

function mel(pairs: [number, number, number][]): NoteEvent[] {
  return pairs.map(([midi, start, dur], i) => ({
    id: createId(`c${i}`),
    midi,
    velocity: 0.75,
    startBeats: start,
    durationBeats: dur,
  }))
}

const twinkle = mel([
  [60, 0, 1], [60, 1, 1], [67, 2, 1], [67, 3, 1], [69, 4, 1], [69, 5, 1], [67, 6, 2],
  [65, 8, 1], [65, 9, 1], [64, 10, 1], [64, 11, 1], [62, 12, 1], [62, 13, 1], [60, 14, 2],
])

const ode = mel([
  [64, 0, 1], [64, 1, 1], [65, 2, 1], [67, 3, 1], [67, 4, 1], [65, 5, 1], [64, 6, 1], [62, 7, 1],
  [60, 8, 1], [60, 9, 1], [62, 10, 1], [64, 11, 1], [64, 12, 1.5], [62, 13.5, 0.5], [62, 14, 2],
])

const blues = mel([
  [60, 0, 0.5], [63, 0.5, 0.5], [65, 1, 0.5], [66, 1.5, 0.5], [65, 2, 0.5], [63, 2.5, 0.5], [60, 3, 1],
  [58, 4, 0.5], [60, 4.5, 1.5], [63, 6, 0.5], [65, 6.5, 0.5], [60, 7, 1],
])

const canon = mel([
  [67, 0, 0.5], [64, 0.5, 0.5], [60, 1, 0.5], [64, 1.5, 0.5], [67, 2, 0.5], [64, 2.5, 0.5], [60, 3, 0.5], [64, 3.5, 0.5],
  [69, 4, 0.5], [65, 4.5, 0.5], [60, 5, 0.5], [65, 5.5, 0.5], [69, 6, 0.5], [65, 6.5, 0.5], [60, 7, 0.5], [65, 7.5, 0.5],
  [71, 8, 0.5], [67, 8.5, 0.5], [62, 9, 0.5], [67, 9.5, 0.5], [71, 10, 0.5], [67, 10.5, 0.5], [62, 11, 0.5], [67, 11.5, 0.5],
  [72, 12, 0.5], [67, 12.5, 0.5], [64, 13, 0.5], [67, 13.5, 0.5], [72, 14, 2],
])

const penta = mel([
  [60, 0, 0.5], [62, 0.5, 0.5], [64, 1, 0.5], [67, 1.5, 0.5], [69, 2, 1], [67, 3, 0.5], [64, 3.5, 0.5],
  [62, 4, 0.5], [60, 4.5, 1.5], [67, 6, 0.5], [69, 6.5, 0.5], [72, 7, 1], [69, 8, 0.5], [67, 8.5, 0.5], [64, 9, 2],
])

const scaleRun = mel([
  [60, 0, 0.5], [62, 0.5, 0.5], [64, 1, 0.5], [65, 1.5, 0.5], [67, 2, 0.5], [69, 2.5, 0.5], [71, 3, 0.5], [72, 3.5, 1],
  [71, 4.5, 0.5], [69, 5, 0.5], [67, 5.5, 0.5], [65, 6, 0.5], [64, 6.5, 0.5], [62, 7, 0.5], [60, 7.5, 1],
])

const mary = mel([
  [64, 0, 1], [62, 1, 1], [60, 2, 1], [62, 3, 1], [64, 4, 1], [64, 5, 1], [64, 6, 2],
  [62, 8, 1], [62, 9, 1], [62, 10, 2], [64, 12, 1], [67, 13, 1], [67, 14, 2],
])

const hotCross = mel([
  [60, 0, 1], [62, 1, 1], [64, 2, 2], [60, 4, 1], [62, 5, 1], [64, 6, 2],
  [64, 8, 0.5], [64, 8.5, 0.5], [62, 9, 0.5], [62, 9.5, 0.5], [60, 10, 2],
])

const frere = mel([
  [60, 0, 1], [62, 1, 1], [64, 2, 1], [60, 3, 1], [60, 4, 1], [62, 5, 1], [64, 6, 1], [60, 7, 1],
  [64, 8, 1], [65, 9, 1], [67, 10, 2], [64, 12, 1], [65, 13, 1], [67, 14, 2],
])

const sharpDrill = mel([
  [60, 0, 0.5], [61, 0.5, 0.5], [62, 1, 0.5], [63, 1.5, 0.5], [64, 2, 1],
  [65, 3, 0.5], [66, 3.5, 0.5], [67, 4, 0.5], [68, 4.5, 0.5], [69, 5, 1],
  [67, 6, 0.5], [66, 6.5, 0.5], [64, 7, 0.5], [63, 7.5, 0.5], [60, 8, 2],
])

const london = mel([
  [67, 0, 1], [65, 1, 1], [64, 2, 1], [62, 3, 1], [60, 4, 1], [62, 5, 1], [64, 6, 2],
  [67, 8, 1], [65, 9, 1], [64, 10, 1], [62, 11, 1], [64, 12, 1], [62, 13, 1], [60, 14, 2],
])

export const CATALOG: CatalogSong[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Sketch',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 96,
    tags: ['easy', 'folk', 'beginner'],
    description: 'First song most people know — perfect Typealong intro.',
    midiUrl: './demos/twinkle-sketch.mid',
    notes: twinkle,
  },
  {
    id: 'mary',
    title: 'Mary Had a Little Lamb',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 100,
    tags: ['easy', 'folk', 'beginner'],
    description: 'Short stepwise melody on the home row.',
    notes: mary,
  },
  {
    id: 'hot-cross',
    title: 'Hot Cross Buns',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 88,
    tags: ['easy', 'folk'],
    description: 'Three notes, big rests — learn the rhythm of typing.',
    notes: hotCross,
  },
  {
    id: 'ode',
    title: 'Joy Motif',
    composer: 'Beethoven (adapted)',
    difficulty: 'easy',
    bpm: 108,
    tags: ['easy', 'classical'],
    description: 'Ode to Joy phrase as a typing paragraph.',
    midiUrl: './demos/joy-motif.mid',
    notes: ode,
  },
  {
    id: 'frere',
    title: 'Frère Jacques',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 104,
    tags: ['easy', 'folk', 'round'],
    description: 'Round-friendly melody for steady typing.',
    notes: frere,
  },
  {
    id: 'london',
    title: 'London Bridge',
    composer: 'Traditional',
    difficulty: 'easy',
    bpm: 100,
    tags: ['easy', 'folk'],
    description: 'Descending lines that teach finger travel.',
    notes: london,
  },
  {
    id: 'scale-run',
    title: 'C Major Run',
    composer: 'Keytone',
    difficulty: 'medium',
    bpm: 110,
    tags: ['medium', 'technique', 'scale'],
    description: 'Up and down the scale — builds layout fluency.',
    notes: scaleRun,
  },
  {
    id: 'blues',
    title: 'Blue Keys',
    composer: 'Keytone',
    difficulty: 'medium',
    bpm: 92,
    tags: ['medium', 'blues', 'sharps'],
    description: 'Blue notes need Shift (uppercase in the paragraph).',
    midiUrl: './demos/blue-keys.mid',
    notes: blues,
  },
  {
    id: 'canon',
    title: 'Arpeggio Canon',
    composer: 'Keytone',
    difficulty: 'medium',
    bpm: 100,
    tags: ['medium', 'classical', 'arpeggio'],
    description: 'Broken chords across two octaves.',
    midiUrl: './demos/arpeggio-canon.mid',
    notes: canon,
  },
  {
    id: 'penta',
    title: 'Pentatonic Drift',
    composer: 'Keytone',
    difficulty: 'challenge',
    bpm: 110,
    tags: ['challenge', 'pentatonic', 'improv'],
    description: 'Wider leaps — challenge mode material.',
    midiUrl: './demos/pentatonic-drift.mid',
    notes: penta,
  },
  {
    id: 'sharp-drill',
    title: 'Sharp Drill',
    composer: 'Keytone',
    difficulty: 'challenge',
    bpm: 96,
    tags: ['challenge', 'sharps', 'technique'],
    description: 'Chromatic steps — uppercase chars mean hold Shift.',
    notes: sharpDrill,
  },
]
