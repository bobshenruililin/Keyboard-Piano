import * as Tone from 'tone'
import { audioEngine } from '../audio/AudioEngine'
import { createId, type NoteEvent, type QuantizeGrid } from '../types'

export type RecordState = 'idle' | 'armed' | 'recording' | 'stopped'

interface LiveNote {
  id: string
  midi: number
  velocity: number
  startBeats: number
}

function beatsNow(): number {
  const [bars, beats, sixteenths] = Tone.getTransport()
    .position.toString()
    .split(':')
    .map(Number)
  return bars * 4 + beats + sixteenths / 4
}

export function quantizeBeats(beats: number, grid: QuantizeGrid): number {
  if (grid === 'off') return beats
  const step = grid === '1/4' ? 1 : grid === '1/8' ? 0.5 : 0.25
  return Math.round(beats / step) * step
}

/**
 * Captures live note events against Tone.Transport timeline.
 */
export class Recorder {
  private state: RecordState = 'idle'
  private notes: NoteEvent[] = []
  private live = new Map<number, LiveNote>()
  private quantize: QuantizeGrid = 'off'
  private unsub: (() => void) | null = null
  private listeners = new Set<(notes: NoteEvent[], state: RecordState) => void>()

  getNotes(): NoteEvent[] {
    return this.notes.map((n) => ({ ...n }))
  }

  getState(): RecordState {
    return this.state
  }

  setQuantize(q: QuantizeGrid): void {
    this.quantize = q
  }

  subscribe(fn: (notes: NoteEvent[], state: RecordState) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit(): void {
    const notes = this.getNotes()
    for (const l of this.listeners) l(notes, this.state)
  }

  arm(): void {
    this.state = 'armed'
    this.emit()
  }

  clear(): void {
    this.notes = []
    this.live.clear()
    this.state = 'idle'
    this.emit()
  }

  setNotes(notes: NoteEvent[]): void {
    this.notes = notes.map((n) => ({ ...n }))
    this.state = 'stopped'
    this.emit()
  }

  start(): void {
    if (this.state === 'recording') return
    this.state = 'recording'
    if (Tone.getTransport().state !== 'started') {
      Tone.getTransport().start()
    }
    this.unsub?.()
    this.unsub = audioEngine.onNotes((midi, on, velocity) => {
      if (this.state !== 'recording') return
      if (midi < 0) return
      if (on) {
        if (this.live.has(midi)) return
        const start = quantizeBeats(beatsNow(), this.quantize)
        const id = createId('rec')
        this.live.set(midi, { id, midi, velocity, startBeats: start })
      } else {
        const live = this.live.get(midi)
        if (!live) return
        this.live.delete(midi)
        const end = Math.max(live.startBeats + 0.05, beatsNow())
        this.notes.push({
          id: live.id,
          midi: live.midi,
          velocity: live.velocity,
          startBeats: live.startBeats,
          durationBeats: end - live.startBeats,
        })
        this.emit()
      }
    })
    this.emit()
  }

  stop(): void {
    // close any live notes
    const end = beatsNow()
    for (const live of this.live.values()) {
      this.notes.push({
        id: live.id,
        midi: live.midi,
        velocity: live.velocity,
        startBeats: live.startBeats,
        durationBeats: Math.max(0.05, end - live.startBeats),
      })
    }
    this.live.clear()
    this.unsub?.()
    this.unsub = null
    this.state = 'stopped'
    this.emit()
  }

  /** Apply quantize to all note starts & snap durations */
  applyQuantize(grid: QuantizeGrid): void {
    if (grid === 'off') return
    this.notes = this.notes.map((n) => {
      const start = quantizeBeats(n.startBeats, grid)
      const end = quantizeBeats(n.startBeats + n.durationBeats, grid)
      return {
        ...n,
        startBeats: start,
        durationBeats: Math.max(0.25, end - start),
      }
    })
    this.emit()
  }
}

export const recorder = new Recorder()
