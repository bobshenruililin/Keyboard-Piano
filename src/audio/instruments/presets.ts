import type { AdsrParams, InstrumentId, InstrumentParams } from '../../types'

export interface InstrumentDefinition {
  id: InstrumentId
  name: string
  tagline: string
  defaultParams: InstrumentParams
}

const pianoAdsr: AdsrParams = { attack: 0.005, decay: 0.35, sustain: 0.25, release: 0.45 }
const organAdsr: AdsrParams = { attack: 0.02, decay: 0.1, sustain: 0.9, release: 0.15 }
const stringsAdsr: AdsrParams = { attack: 0.25, decay: 0.3, sustain: 0.75, release: 0.8 }
const leadAdsr: AdsrParams = { attack: 0.01, decay: 0.2, sustain: 0.55, release: 0.25 }
const bassAdsr: AdsrParams = { attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.2 }
const bellAdsr: AdsrParams = { attack: 0.001, decay: 1.2, sustain: 0.05, release: 1.4 }
const padAdsr: AdsrParams = { attack: 0.6, decay: 0.5, sustain: 0.85, release: 1.8 }
const epAdsr: AdsrParams = { attack: 0.008, decay: 0.5, sustain: 0.3, release: 0.55 }

export const INSTRUMENTS: InstrumentDefinition[] = [
  {
    id: 'concertPiano',
    name: 'Concert Piano',
    tagline: 'Layered hammers with gentle release noise',
    defaultParams: { adsr: pianoAdsr, filterCutoff: 5200, presence: 0.55 },
  },
  {
    id: 'electricPiano',
    name: 'Electric Piano',
    tagline: 'Rhodes-like tines with soft bell overtones',
    defaultParams: { adsr: epAdsr, filterCutoff: 2800, presence: 0.45 },
  },
  {
    id: 'organ',
    name: 'Reed Organ',
    tagline: 'Sustained drawbar warmth',
    defaultParams: { adsr: organAdsr, filterCutoff: 3600, presence: 0.4 },
  },
  {
    id: 'strings',
    name: 'Warm Strings',
    tagline: 'Slow bow pad for pads and countermelodies',
    defaultParams: { adsr: stringsAdsr, filterCutoff: 2400, presence: 0.35 },
  },
  {
    id: 'synthLead',
    name: 'Synth Lead',
    tagline: 'Bright saw lead with bite',
    defaultParams: { adsr: leadAdsr, filterCutoff: 4200, presence: 0.7 },
  },
  {
    id: 'synthBass',
    name: 'Synth Bass',
    tagline: 'Punchy low-end for left-hand lines',
    defaultParams: { adsr: bassAdsr, filterCutoff: 900, presence: 0.6 },
  },
  {
    id: 'bell',
    name: 'Celesta Bell',
    tagline: 'Sparkling metallic chimes',
    defaultParams: { adsr: bellAdsr, filterCutoff: 6000, presence: 0.5 },
  },
  {
    id: 'ambientPad',
    name: 'Ambient Pad',
    tagline: 'Wide evolving atmosphere',
    defaultParams: { adsr: padAdsr, filterCutoff: 1800, presence: 0.3 },
  },
]

export function getInstrument(id: InstrumentId): InstrumentDefinition {
  return INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0]
}
