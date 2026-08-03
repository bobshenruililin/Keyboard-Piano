import type { NoteEvent } from '../types'

const ONSET_CLUSTER = 0.12 // beats — notes starting within this share an onset

/**
 * Reduce polyphonic MIDI to a monophonic melody line.
 * Prefer the highest pitch at each onset cluster; skip drum-range spam.
 */
export function extractMelody(notes: NoteEvent[]): NoteEvent[] {
  if (notes.length === 0) return []

  // Filter likely percussion / extreme outliers
  const filtered = notes.filter((n) => n.midi >= 36 && n.midi <= 96)
  const sorted = [...filtered].sort((a, b) => a.startBeats - b.startBeats || b.midi - a.midi)

  const melody: NoteEvent[] = []
  let i = 0
  while (i < sorted.length) {
    const clusterStart = sorted[i].startBeats
    const cluster: NoteEvent[] = []
    while (i < sorted.length && sorted[i].startBeats - clusterStart <= ONSET_CLUSTER) {
      cluster.push(sorted[i])
      i++
    }
    // Highest note in cluster
    cluster.sort((a, b) => b.midi - a.midi)
    const pick = cluster[0]
    // Avoid immediate re-triggers of same pitch with tiny duration noise
    const prev = melody[melody.length - 1]
    if (prev && prev.midi === pick.midi && pick.startBeats - prev.startBeats < 0.05) {
      continue
    }
    melody.push({ ...pick })
  }

  return melody
}
