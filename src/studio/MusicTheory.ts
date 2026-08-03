import {
  NOTE_NAMES,
  type NoteName,
  type ScaleMode,
} from '../types'

const SCALE_INTERVALS: Record<ScaleMode, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  pentatonicMajor: [0, 2, 4, 7, 9],
  pentatonicMinor: [0, 3, 5, 7, 10],
}

export const SCALE_MODE_LABELS: Record<ScaleMode, string> = {
  major: 'Major',
  naturalMinor: 'Natural Minor',
  dorian: 'Dorian',
  mixolydian: 'Mixolydian',
  pentatonicMajor: 'Major Pentatonic',
  pentatonicMinor: 'Minor Pentatonic',
}

export function rootToPc(root: NoteName): number {
  return NOTE_NAMES.indexOf(root)
}

export function scalePitchClasses(root: NoteName, mode: ScaleMode): Set<number> {
  const r = rootToPc(root)
  return new Set(SCALE_INTERVALS[mode].map((i) => (r + i) % 12))
}

export function midiInScale(midi: number, root: NoteName, mode: ScaleMode): boolean {
  return scalePitchClasses(root, mode).has(((midi % 12) + 12) % 12)
}

const CHORD_TEMPLATES: { name: string; intervals: number[] }[] = [
  { name: 'maj', intervals: [0, 4, 7] },
  { name: 'min', intervals: [0, 3, 7] },
  { name: 'dim', intervals: [0, 3, 6] },
  { name: 'aug', intervals: [0, 4, 8] },
  { name: 'sus2', intervals: [0, 2, 7] },
  { name: 'sus4', intervals: [0, 5, 7] },
  { name: '7', intervals: [0, 4, 7, 10] },
  { name: 'maj7', intervals: [0, 4, 7, 11] },
  { name: 'min7', intervals: [0, 3, 7, 10] },
  { name: 'maj6', intervals: [0, 4, 7, 9] },
  { name: 'min6', intervals: [0, 3, 7, 9] },
]

export function detectChord(midis: number[]): string | null {
  if (midis.length < 2) return null
  const pcs = [...new Set(midis.map((m) => ((m % 12) + 12) % 12))].sort((a, b) => a - b)
  if (pcs.length < 2) return null

  for (const root of pcs) {
    const relative = new Set(pcs.map((p) => (p - root + 12) % 12))
    for (const t of CHORD_TEMPLATES) {
      if (t.intervals.every((i) => relative.has(i)) && t.intervals.length === relative.size) {
        return `${NOTE_NAMES[root]}${t.name === 'maj' ? '' : t.name}`
      }
    }
    // Allow subset match for richer voicings: template contained in relative
    for (const t of CHORD_TEMPLATES) {
      if (t.intervals.every((i) => relative.has(i))) {
        return `${NOTE_NAMES[root]}${t.name === 'maj' ? '' : t.name}`
      }
    }
  }
  return pcs.map((p) => NOTE_NAMES[p]).join(' · ')
}

/** Diatonic triads for a key */
export function diatonicChords(root: NoteName, mode: ScaleMode): string[] {
  const intervals = SCALE_INTERVALS[mode]
  if (intervals.length < 7) {
    // pentatonic — just list scale tones as "chords"
    return intervals.map((i) => NOTE_NAMES[(rootToPc(root) + i) % 12])
  }
  const qualities =
    mode === 'major' || mode === 'mixolydian'
      ? ['', 'm', 'm', '', '', 'm', 'dim']
      : mode === 'naturalMinor' || mode === 'dorian'
        ? ['m', 'dim', '', 'm', 'm', '', '']
        : ['', 'm', 'm', '', '', 'm', 'dim']

  return intervals.slice(0, 7).map((i, idx) => {
    const name = NOTE_NAMES[(rootToPc(root) + i) % 12]
    return `${name}${qualities[idx] ?? ''}`
  })
}
