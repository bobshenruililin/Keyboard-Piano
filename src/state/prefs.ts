import type {
  EffectsParams,
  InstrumentId,
  InstrumentParams,
  NoteLabelMode,
  QuantizeGrid,
  ScaleMode,
  NoteName,
  SessionPrefs,
} from '../types'
import { getInstrument } from '../audio/instruments/presets'

const STORAGE_KEY = 'keytone.session.v1'

export const DEFAULT_PREFS: SessionPrefs = {
  octaveOffset: 0,
  velocity: 0.75,
  instrumentId: 'concertPiano',
  instrumentParams: getInstrument('concertPiano').defaultParams,
  effects: { reverb: 0.28, delay: 0.08, chorus: 0.05, filter: 0.92 },
  bpm: 100,
  timeSignature: [4, 4],
  quantize: 'off',
  noteLabels: 'names',
  leftHanded: false,
  scaleRoot: 'C',
  scaleMode: 'major',
  showScaleHighlight: false,
  keyRemap: {},
  metronomeOn: false,
}

export function loadPrefs(): SessionPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PREFS, instrumentParams: { ...DEFAULT_PREFS.instrumentParams, adsr: { ...DEFAULT_PREFS.instrumentParams.adsr } }, effects: { ...DEFAULT_PREFS.effects } }
    const parsed = JSON.parse(raw) as Partial<SessionPrefs>
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      instrumentParams: {
        ...DEFAULT_PREFS.instrumentParams,
        ...parsed.instrumentParams,
        adsr: {
          ...DEFAULT_PREFS.instrumentParams.adsr,
          ...parsed.instrumentParams?.adsr,
        },
      },
      effects: { ...DEFAULT_PREFS.effects, ...parsed.effects },
      timeSignature: parsed.timeSignature ?? DEFAULT_PREFS.timeSignature,
      keyRemap: parsed.keyRemap ?? {},
    }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

export function savePrefs(prefs: SessionPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // ignore quota
  }
}

export type SavedTake = {
  notes: SessionPrefs extends never ? never : import('../types').NoteEvent[]
  savedAt: number
  name: string
}

const TAKE_KEY = 'keytone.lastTake.v1'

export function saveTake(notes: import('../types').NoteEvent[], name = 'Last take'): void {
  try {
    localStorage.setItem(TAKE_KEY, JSON.stringify({ notes, savedAt: Date.now(), name }))
  } catch {
    /* ignore */
  }
}

export function loadTake(): { notes: import('../types').NoteEvent[]; name: string } | null {
  try {
    const raw = localStorage.getItem(TAKE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clampVelocity(v: number): number {
  return Math.max(0.15, Math.min(1, v))
}

export function clampOctave(o: number): number {
  return Math.max(-3, Math.min(3, o))
}

export type PrefPatch = Partial<{
  octaveOffset: number
  velocity: number
  instrumentId: InstrumentId
  instrumentParams: InstrumentParams
  effects: EffectsParams
  bpm: number
  timeSignature: [number, number]
  quantize: QuantizeGrid
  noteLabels: NoteLabelMode
  leftHanded: boolean
  scaleRoot: NoteName
  scaleMode: ScaleMode
  showScaleHighlight: boolean
  keyRemap: Record<string, string>
  metronomeOn: boolean
}>
