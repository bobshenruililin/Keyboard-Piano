import * as Tone from 'tone'
import type { EffectsParams, InstrumentId, InstrumentParams, NoteEvent } from '../types'
import { midiToNoteName } from '../types'
import { getInstrument } from '../audio/instruments/presets'
import { downloadBlob } from './MidiIO'

function writeWav(samples: Float32Array[], sampleRate: number): Blob {
  const numChannels = samples.length
  const length = samples[0]?.length ?? 0
  const buffer = new ArrayBuffer(44 + length * numChannels * 2)
  const view = new DataView(buffer)

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + length * numChannels * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * 2, true)
  view.setUint16(32, numChannels * 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, length * numChannels * 2, true)

  let offset = 44
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, samples[ch][i] ?? 0))
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      offset += 2
    }
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

function createOfflineSynth(
  id: InstrumentId,
  params: InstrumentParams,
): Tone.PolySynth | Tone.PolySynth<Tone.FMSynth> | Tone.PolySynth<Tone.AMSynth> {
  const { adsr } = params
  let synth: Tone.PolySynth | Tone.PolySynth<Tone.FMSynth> | Tone.PolySynth<Tone.AMSynth>
  switch (id) {
    case 'electricPiano':
      synth = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2.2,
        modulationIndex: 1.8,
        envelope: { ...adsr },
      })
      break
    case 'bell':
      synth = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 7.5,
        modulationIndex: 12,
        envelope: { ...adsr },
      })
      break
    case 'strings':
      synth = new Tone.PolySynth(Tone.AMSynth, {
        envelope: { ...adsr },
      })
      break
    case 'ambientPad':
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 22 },
        envelope: { ...adsr },
      })
      break
    case 'organ':
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine8' },
        envelope: { ...adsr },
      })
      break
    case 'synthBass':
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'square' },
        envelope: { ...adsr },
      })
      break
    case 'synthLead':
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { ...adsr },
      })
      break
    default:
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { ...adsr },
      })
  }
  synth.maxPolyphony = 32
  return synth
}

export async function bounceNotesToWav(
  notes: NoteEvent[],
  opts: {
    bpm: number
    instrumentId: InstrumentId
    instrumentParams?: InstrumentParams
    effects?: EffectsParams
    filename?: string
  },
): Promise<void> {
  if (notes.length === 0) throw new Error('No notes to export')

  const params = opts.instrumentParams ?? getInstrument(opts.instrumentId).defaultParams
  const fx = opts.effects ?? { reverb: 0.25, delay: 0, chorus: 0, filter: 0.9 }
  const endBeats = Math.max(...notes.map((n) => n.startBeats + n.durationBeats)) + 2
  const durationSec = (endBeats / opts.bpm) * 60
  const sampleRate = 44100

  const buffer = await Tone.Offline(async () => {
    const filter = new Tone.Filter(400 * Math.pow(14000 / 400, fx.filter), 'lowpass')
    const reverb = new Tone.Reverb({ decay: 2.2, wet: fx.reverb * 0.6 })
    const delay = new Tone.FeedbackDelay({ delayTime: 0.25, feedback: 0.25, wet: fx.delay * 0.5 })
    const synth = createOfflineSynth(opts.instrumentId, params)
    synth.volume.value = -8
    await reverb.generate()
    synth.chain(filter, delay, reverb, Tone.getDestination())

    for (const n of notes) {
      const startSec = (n.startBeats / opts.bpm) * 60
      const durSec = (n.durationBeats / opts.bpm) * 60
      synth.triggerAttackRelease(midiToNoteName(n.midi), durSec, startSec, n.velocity)
    }
  }, durationSec, 2, sampleRate)

  const left = buffer.getChannelData(0)
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left
  const blob = writeWav([left, right], sampleRate)
  downloadBlob(blob, opts.filename ?? 'keytone-performance.wav')
}
