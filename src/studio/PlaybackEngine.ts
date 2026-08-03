import * as Tone from 'tone'
import { audioEngine } from '../audio/AudioEngine'
import type { NoteEvent } from '../types'

/**
 * Schedules note events on Tone.Transport for playback / play-along.
 */
export class PlaybackEngine {
  private scheduled: number[] = []
  private guideNotes = new Set<number>()
  private listeners = new Set<(active: Set<number>) => void>()
  private muteGuide = false

  subscribe(fn: (active: Set<number>) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit(): void {
    const snap = new Set(this.guideNotes)
    for (const l of this.listeners) l(snap)
  }

  setMuteGuide(mute: boolean): void {
    this.muteGuide = mute
  }

  clear(): void {
    for (const id of this.scheduled) {
      Tone.getTransport().clear(id)
    }
    this.scheduled = []
    this.guideNotes.clear()
    this.emit()
  }

  schedule(notes: NoteEvent[]): void {
    this.clear()
    const transport = Tone.getTransport()
    const beatSec = Tone.Time('4n').toSeconds()

    for (const n of notes) {
      const start = n.startBeats * beatSec
      const duration = Math.max(0.05, n.durationBeats * beatSec)

      const onId = transport.schedule((time) => {
        this.guideNotes.add(n.midi)
        this.emit()
        if (!this.muteGuide) {
          const voice = audioEngine.getVoice()
          if (voice) voice.noteOn(n.midi, n.velocity, time)
          else audioEngine.noteOn(n.midi, n.velocity, time)
        }
      }, start)

      const offId = transport.schedule((time) => {
        this.guideNotes.delete(n.midi)
        this.emit()
        if (!this.muteGuide) {
          const voice = audioEngine.getVoice()
          if (voice) voice.noteOff(n.midi, time)
          else audioEngine.noteOff(n.midi, time)
        }
      }, start + duration)

      this.scheduled.push(onId, offId)
    }
  }

  getGuideNotes(): Set<number> {
    return new Set(this.guideNotes)
  }
}

export const playbackEngine = new PlaybackEngine()
