import * as Tone from 'tone'
import type { EffectsParams } from '../types'

export class EffectsBus {
  readonly input: Tone.Gain
  readonly output: Tone.Gain
  private readonly filter: Tone.Filter
  private readonly chorus: Tone.Chorus
  private readonly delay: Tone.FeedbackDelay
  private readonly reverb: Tone.Reverb
  private readonly dry: Tone.Gain
  private readonly wetGain: Tone.Gain

  constructor() {
    this.input = new Tone.Gain(1)
    this.output = new Tone.Gain(0.9)
    this.filter = new Tone.Filter({ frequency: 12000, type: 'lowpass', rolloff: -12 })
    this.chorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3.5, depth: 0.5, wet: 0 })
    this.delay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.28, wet: 0 })
    this.reverb = new Tone.Reverb({ decay: 2.4, preDelay: 0.02, wet: 0.2 })
    this.dry = new Tone.Gain(1)
    this.wetGain = new Tone.Gain(1)

    this.chorus.start()

    this.input.connect(this.filter)
    this.filter.connect(this.chorus)
    this.chorus.fan(this.dry, this.delay)
    this.delay.connect(this.reverb)
    this.reverb.connect(this.wetGain)
    this.dry.connect(this.output)
    this.wetGain.connect(this.output)
    this.output.toDestination()
  }

  async ready(): Promise<void> {
    await this.reverb.generate()
  }

  setParams(params: EffectsParams): void {
    const rev = Math.max(0, Math.min(1, params.reverb))
    const del = Math.max(0, Math.min(1, params.delay))
    const cho = Math.max(0, Math.min(1, params.chorus))
    const filt = Math.max(0, Math.min(1, params.filter))

    this.reverb.wet.value = rev * 0.65
    this.delay.wet.value = del * 0.55
    this.chorus.wet.value = cho * 0.7
    // filter slider: 0 = dark (~400Hz), 1 = open (~14kHz)
    const hz = 400 * Math.pow(14000 / 400, filt)
    this.filter.frequency.rampTo(hz, 0.05)
  }

  dispose(): void {
    this.input.dispose()
    this.output.dispose()
    this.filter.dispose()
    this.chorus.dispose()
    this.delay.dispose()
    this.reverb.dispose()
    this.dry.dispose()
    this.wetGain.dispose()
  }
}
