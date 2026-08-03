import * as Tone from 'tone'
import type { InstrumentId, InstrumentParams } from '../../types'
import { midiToNoteName } from '../../types'

interface ActiveVoice {
  midi: number
  released: boolean
}

/**
 * Builds instrument-specific poly synths routed into a shared destination.
 */
export class InstrumentVoice {
  readonly id: InstrumentId
  private synth: Tone.PolySynth | Tone.PolySynth<Tone.FMSynth> | Tone.PolySynth<Tone.AMSynth>
  private readonly filter: Tone.Filter
  private readonly presenceGain: Tone.Gain
  private readonly hammer: Tone.NoiseSynth | null
  private readonly output: Tone.Gain
  private readonly active = new Map<number, ActiveVoice>()

  constructor(id: InstrumentId, destination: Tone.ToneAudioNode, params: InstrumentParams) {
    this.id = id
    this.output = new Tone.Gain(1)
    this.filter = new Tone.Filter({
      frequency: params.filterCutoff,
      type: 'lowpass',
      Q: 0.7,
    })
    this.presenceGain = new Tone.Gain(0.5 + params.presence * 0.5)
    this.synth = this.createSynth(id)
    this.hammer = id === 'concertPiano' ? this.createHammer() : null

    this.synth.connect(this.filter)
    this.filter.connect(this.presenceGain)
    this.presenceGain.connect(this.output)
    if (this.hammer) {
      this.hammer.connect(this.output)
    }
    this.output.connect(destination)
    this.applyParams(params)
  }

  private createHammer(): Tone.NoiseSynth {
    return new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.01 },
      volume: -28,
    })
  }

  private createSynth(
    id: InstrumentId,
  ): Tone.PolySynth | Tone.PolySynth<Tone.FMSynth> | Tone.PolySynth<Tone.AMSynth> {
    let synth: Tone.PolySynth | Tone.PolySynth<Tone.FMSynth> | Tone.PolySynth<Tone.AMSynth>
    let poly = 24

    switch (id) {
      case 'concertPiano':
        synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.005, decay: 0.35, sustain: 0.25, release: 0.45 },
        })
        poly = 32
        break
      case 'electricPiano':
        synth = new Tone.PolySynth(Tone.FMSynth, {
          harmonicity: 2.2,
          modulationIndex: 1.8,
          oscillator: { type: 'sine' },
          modulation: { type: 'sine' },
          envelope: { attack: 0.008, decay: 0.5, sustain: 0.3, release: 0.55 },
          modulationEnvelope: { attack: 0.01, decay: 0.3, sustain: 0.1, release: 0.3 },
        })
        break
      case 'organ':
        synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine8' },
          envelope: { attack: 0.02, decay: 0.1, sustain: 0.9, release: 0.15 },
        })
        break
      case 'strings':
        synth = new Tone.PolySynth(Tone.AMSynth, {
          harmonicity: 1.5,
          oscillator: { type: 'sawtooth' },
          envelope: { attack: 0.25, decay: 0.3, sustain: 0.75, release: 0.8 },
          modulation: { type: 'sine' },
          modulationEnvelope: { attack: 0.3, decay: 0.2, sustain: 0.6, release: 0.8 },
        })
        poly = 16
        break
      case 'synthLead':
        synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sawtooth' },
          envelope: { attack: 0.01, decay: 0.2, sustain: 0.55, release: 0.25 },
        })
        poly = 12
        break
      case 'synthBass':
        synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'square' },
          envelope: { attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.2 },
        })
        poly = 8
        break
      case 'bell':
        synth = new Tone.PolySynth(Tone.FMSynth, {
          harmonicity: 7.5,
          modulationIndex: 12,
          oscillator: { type: 'sine' },
          modulation: { type: 'sine' },
          envelope: { attack: 0.001, decay: 1.2, sustain: 0.05, release: 1.4 },
          modulationEnvelope: { attack: 0.001, decay: 0.4, sustain: 0.05, release: 0.4 },
        })
        poly = 16
        break
      case 'ambientPad':
        synth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'fatsawtooth', count: 3, spread: 22 },
          envelope: { attack: 0.6, decay: 0.5, sustain: 0.85, release: 1.8 },
        })
        poly = 12
        break
      default:
        synth = new Tone.PolySynth(Tone.Synth)
    }

    synth.maxPolyphony = poly
    return synth
  }

  applyParams(params: InstrumentParams): void {
    const { adsr } = params
    this.synth.set({
      envelope: {
        attack: adsr.attack,
        decay: adsr.decay,
        sustain: adsr.sustain,
        release: adsr.release,
      },
    })
    this.filter.frequency.rampTo(params.filterCutoff, 0.05)
    this.presenceGain.gain.rampTo(0.45 + params.presence * 0.55, 0.05)

    const trim: Record<InstrumentId, number> = {
      concertPiano: -6,
      electricPiano: -8,
      organ: -10,
      strings: -9,
      synthLead: -10,
      synthBass: -6,
      bell: -12,
      ambientPad: -11,
    }
    this.synth.volume.value = trim[this.id]
  }

  noteOn(midi: number, velocity: number, time?: number): void {
    const note = midiToNoteName(midi)
    const vel = Math.max(0.05, Math.min(1, velocity))
    const t = time ?? Tone.now()
    this.synth.triggerAttack(note, t, vel)
    if (this.hammer) {
      this.hammer.volume.value = -32 + vel * 8
      this.hammer.triggerAttackRelease(0.05, t, vel * 0.4)
    }
    this.active.set(midi, { midi, released: false })
  }

  noteOff(midi: number, time?: number): void {
    const note = midiToNoteName(midi)
    const t = time ?? Tone.now()
    this.synth.triggerRelease(note, t)
    this.active.delete(midi)
  }

  releaseAll(time?: number): void {
    const t = time ?? Tone.now()
    this.synth.releaseAll(t)
    this.active.clear()
  }

  triggerAttackRelease(
    midi: number,
    duration: Tone.Unit.Time,
    time: Tone.Unit.Time,
    velocity: number,
  ): void {
    const note = midiToNoteName(midi)
    this.synth.triggerAttackRelease(note, duration, time, velocity)
  }

  dispose(): void {
    this.releaseAll()
    this.synth.dispose()
    this.filter.dispose()
    this.presenceGain.dispose()
    this.hammer?.dispose()
    this.output.dispose()
  }
}
