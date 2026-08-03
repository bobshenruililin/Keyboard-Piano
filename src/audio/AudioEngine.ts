import * as Tone from 'tone'
import type {
  EffectsParams,
  InstrumentId,
  InstrumentParams,
} from '../types'
import { EffectsBus } from './effects'
import { getInstrument } from './instruments/presets'
import { InstrumentVoice } from './instruments/InstrumentVoice'

type NoteListener = (midi: number, on: boolean, velocity: number) => void

/**
 * Singleton-ish audio facade: context unlock, instrument swap, FX, note I/O.
 */
export class AudioEngine {
  private started = false
  private effects: EffectsBus | null = null
  private voice: InstrumentVoice | null = null
  private instrumentId: InstrumentId = 'concertPiano'
  private instrumentParams: InstrumentParams = getInstrument('concertPiano').defaultParams
  private effectsParams: EffectsParams = {
    reverb: 0.28,
    delay: 0.08,
    chorus: 0.05,
    filter: 0.92,
  }
  private readonly held = new Set<number>()
  private sustain = false
  private readonly sustained = new Set<number>()
  private listeners = new Set<NoteListener>()
  private masterMute = false

  get isReady(): boolean {
    return this.started
  }

  get currentInstrument(): InstrumentId {
    return this.instrumentId
  }

  get activeNotes(): ReadonlySet<number> {
    return this.held
  }

  onNotes(listener: NoteListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(midi: number, on: boolean, velocity: number): void {
    for (const l of this.listeners) l(midi, on, velocity)
  }

  async start(): Promise<void> {
    if (this.started) return
    await Tone.start()
    Tone.getTransport().bpm.value = 100
    this.effects = new EffectsBus()
    await this.effects.ready()
    this.effects.setParams(this.effectsParams)
    this.voice = new InstrumentVoice(
      this.instrumentId,
      this.effects.input,
      this.instrumentParams,
    )
    this.started = true
  }

  setInstrument(id: InstrumentId, params?: InstrumentParams): void {
    if (!this.effects) return
    const nextParams = params ?? getInstrument(id).defaultParams
    this.instrumentId = id
    this.instrumentParams = nextParams
    this.voice?.dispose()
    this.voice = new InstrumentVoice(id, this.effects.input, nextParams)
    this.held.clear()
    this.sustained.clear()
  }

  setInstrumentParams(params: InstrumentParams): void {
    this.instrumentParams = params
    this.voice?.applyParams(params)
  }

  setEffects(params: EffectsParams): void {
    this.effectsParams = params
    this.effects?.setParams(params)
  }

  setSustain(on: boolean): void {
    this.sustain = on
    if (!on) {
      for (const midi of [...this.sustained]) {
        if (!this.held.has(midi)) {
          this.voice?.noteOff(midi)
          this.emit(midi, false, 0)
        }
      }
      this.sustained.clear()
    }
  }

  get isSustain(): boolean {
    return this.sustain
  }

  noteOn(midi: number, velocity: number, time?: number): void {
    if (!this.voice || this.masterMute) return
    this.held.add(midi)
    this.sustained.delete(midi)
    this.voice.noteOn(midi, velocity, time)
    this.emit(midi, true, velocity)
  }

  noteOff(midi: number, time?: number): void {
    if (!this.voice) return
    this.held.delete(midi)
    if (this.sustain) {
      this.sustained.add(midi)
      return
    }
    this.voice.noteOff(midi, time)
    this.emit(midi, false, 0)
  }

  releaseAll(): void {
    this.held.clear()
    this.sustained.clear()
    this.voice?.releaseAll()
    for (const l of this.listeners) {
      // notify UI to clear all — use sentinel -1
      l(-1, false, 0)
    }
  }

  setMuteGuide(mute: boolean): void {
    this.masterMute = mute
    if (mute) this.releaseAll()
  }

  /** Used by playback / offline bounce */
  getVoice(): InstrumentVoice | null {
    return this.voice
  }

  getEffectsInput(): Tone.ToneAudioNode | null {
    return this.effects?.input ?? null
  }

  dispose(): void {
    this.releaseAll()
    this.voice?.dispose()
    this.effects?.dispose()
    this.voice = null
    this.effects = null
    this.started = false
  }
}

export const audioEngine = new AudioEngine()
