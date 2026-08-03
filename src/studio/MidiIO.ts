import { Midi } from '@tonejs/midi'
import { createId, type NoteEvent } from '../types'

export async function parseMidiFile(file: File | Blob | ArrayBuffer): Promise<{
  notes: NoteEvent[]
  bpm: number
  name: string
}> {
  let buffer: ArrayBuffer
  if (file instanceof ArrayBuffer) {
    buffer = file
  } else {
    buffer = await file.arrayBuffer()
  }
  const midi = new Midi(buffer)
  const bpm = midi.header.tempos[0]?.bpm ?? 120
  const notes: NoteEvent[] = []
  for (const track of midi.tracks) {
    for (const n of track.notes) {
      notes.push({
        id: createId('midi'),
        midi: n.midi,
        velocity: n.velocity,
        startBeats: n.ticks / midi.header.ppq,
        durationBeats: Math.max(0.05, n.durationTicks / midi.header.ppq),
      })
    }
  }
  notes.sort((a, b) => a.startBeats - b.startBeats)
  return { notes, bpm, name: midi.name || 'Imported MIDI' }
}

export function exportNotesToMidi(
  notes: NoteEvent[],
  opts: { bpm: number; name?: string } = { bpm: 100 },
): Blob {
  const midi = new Midi()
  midi.name = opts.name ?? 'Keytone Performance'
  midi.header.setTempo(opts.bpm)
  const track = midi.addTrack()
  track.name = 'Keytone'
  track.channel = 0
  const ppq = midi.header.ppq
  for (const n of notes) {
    track.addNote({
      midi: n.midi,
      ticks: Math.round(n.startBeats * ppq),
      durationTicks: Math.max(1, Math.round(n.durationBeats * ppq)),
      velocity: n.velocity,
    })
  }
  const bytes = midi.toArray()
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return new Blob([copy], { type: 'audio/midi' })
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Build a minimal Type 0 MIDI file as Uint8Array for demos without external files */
export function buildSimpleMidi(
  notes: { midi: number; start: number; dur: number; vel?: number }[],
  bpm: number,
): Uint8Array {
  const midi = new Midi()
  midi.header.setTempo(bpm)
  const track = midi.addTrack()
  const ppq = midi.header.ppq
  for (const n of notes) {
    track.addNote({
      midi: n.midi,
      ticks: Math.round(n.start * ppq),
      durationTicks: Math.round(n.dur * ppq),
      velocity: n.vel ?? 0.8,
    })
  }
  return midi.toArray()
}
