/** Shared domain types for Keytone */

export type NoteName =
  | 'C'
  | 'C#'
  | 'D'
  | 'D#'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'G#'
  | 'A'
  | 'A#'
  | 'B'

export type InstrumentId =
  | 'concertPiano'
  | 'electricPiano'
  | 'organ'
  | 'strings'
  | 'synthLead'
  | 'synthBass'
  | 'bell'
  | 'ambientPad'

export interface AdsrParams {
  attack: number
  decay: number
  sustain: number
  release: number
}

export interface InstrumentParams {
  adsr: AdsrParams
  filterCutoff: number
  presence: number
}

export interface EffectsParams {
  reverb: number
  delay: number
  chorus: number
  filter: number
}

export interface NoteEvent {
  id: string
  midi: number
  velocity: number
  startBeats: number
  durationBeats: number
}

export interface NoteOnEvent {
  midi: number
  velocity: number
  time?: number
}

export type QuantizeGrid = 'off' | '1/4' | '1/8' | '1/16'

export type RecordState = 'idle' | 'armed' | 'recording' | 'stopped'

export type NoteLabelMode = 'none' | 'names' | 'solfege' | 'midi'

export type AppMode = 'landing' | 'typealong' | 'studio' | 'practice' | 'freeplay'

export type PanelId = 'instruments' | 'theory' | 'library' | 'settings' | null

export type ScaleMode =
  | 'major'
  | 'naturalMinor'
  | 'dorian'
  | 'mixolydian'
  | 'pentatonicMajor'
  | 'pentatonicMinor'

export interface KeyLayoutEntry {
  code: string
  /** Semitone offset from layout base (white-key style mapping before sharp) */
  degree: number
  isWhitePath: boolean
}

export interface SessionPrefs {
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
}

export interface DemoSong {
  id: string
  title: string
  composer: string
  difficulty: 'easy' | 'medium' | 'challenge'
  bpm: number
  description: string
  /** Absolute URL under /demos or generated inline MIDI bytes */
  midiUrl?: string
  /** Inline note events if no file */
  notes?: NoteEvent[]
}

export const MIDI_A4 = 69
export const DEFAULT_VELOCITY = 0.75
export const MIN_MIDI = 21
export const MAX_MIDI = 108

export const NOTE_NAMES: NoteName[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
]

export const SOLFEGE = [
  'Do',
  'Di',
  'Re',
  'Ri',
  'Mi',
  'Fa',
  'Fi',
  'Sol',
  'Si',
  'La',
  'Li',
  'Ti',
]

export function midiToNoteName(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  return `${name}${octave}`
}

export function noteNameToMidi(name: NoteName, octave: number): number {
  return NOTE_NAMES.indexOf(name) + (octave + 1) * 12
}

export function isBlackKey(midi: number): boolean {
  const n = ((midi % 12) + 12) % 12
  return [1, 3, 6, 8, 10].includes(n)
}

export function createId(prefix = 'n'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
}
