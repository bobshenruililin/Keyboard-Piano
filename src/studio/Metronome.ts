import * as Tone from 'tone'

export class Metronome {
  private synth: Tone.MembraneSynth | null = null
  private high: Tone.MetalSynth | null = null
  private id: number | null = null
  private _enabled = false
  private beatsPerBar = 4

  get enabled(): boolean {
    return this._enabled
  }

  setTimeSignature(beats: number): void {
    this.beatsPerBar = Math.max(1, beats)
    void this.beatsPerBar
  }

  private ensure(): void {
    if (this.synth) return
    this.synth = new Tone.MembraneSynth({
      pitchDecay: 0.01,
      octaves: 2,
      envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.05 },
      volume: -18,
    }).toDestination()
    this.high = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.08, release: 0.05 },
      harmonicity: 5.1,
      modulationIndex: 16,
      resonance: 2000,
      volume: -28,
    }).toDestination()
  }

  start(): void {
    this.ensure()
    this._enabled = true
    if (this.id != null) return
    this.id = Tone.getTransport().scheduleRepeat((time) => {
      if (!this._enabled || !this.synth) return
      const pos = Tone.getTransport().position
      const parts = String(Tone.Time(pos).toBarsBeatsSixteenths()).split(':')
      const beat = Number(parts[1] ?? 0)
      if (beat === 0) {
        this.synth.triggerAttackRelease('C2', '32n', time, 0.9)
      } else {
        this.high?.triggerAttackRelease('C5', '32n', time, 0.4)
      }
    }, '4n')
  }

  stop(): void {
    this._enabled = false
  }

  toggle(): boolean {
    if (this._enabled) {
      this.stop()
    } else {
      this.start()
    }
    return this._enabled
  }

  dispose(): void {
    if (this.id != null) {
      Tone.getTransport().clear(this.id)
      this.id = null
    }
    this.synth?.dispose()
    this.high?.dispose()
    this.synth = null
    this.high = null
  }
}

export const metronome = new Metronome()
