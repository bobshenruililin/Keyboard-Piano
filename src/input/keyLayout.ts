import type { KeyLayoutEntry } from '../types'

/**
 * Default two-octave typing layout around middle C.
 * Bottom-ish rows = lower notes; top rows = higher.
 * White-key path degrees map to C major scale steps; Shift/# raises +1 semitone.
 */
export const DEFAULT_LAYOUT: KeyLayoutEntry[] = [
  // Lower octave white keys (Z-row + A-row left)
  { code: 'KeyA', degree: 0, isWhitePath: true }, // C3/C4 depending on octave
  { code: 'KeyS', degree: 2, isWhitePath: true },
  { code: 'KeyD', degree: 4, isWhitePath: true },
  { code: 'KeyF', degree: 5, isWhitePath: true },
  { code: 'KeyG', degree: 7, isWhitePath: true },
  { code: 'KeyH', degree: 9, isWhitePath: true },
  { code: 'KeyJ', degree: 11, isWhitePath: true },
  { code: 'KeyK', degree: 12, isWhitePath: true }, // C next
  { code: 'KeyL', degree: 14, isWhitePath: true },
  { code: 'Semicolon', degree: 16, isWhitePath: true },

  // Upper octave / higher row
  { code: 'KeyQ', degree: 12, isWhitePath: true },
  { code: 'KeyW', degree: 14, isWhitePath: true },
  { code: 'KeyE', degree: 16, isWhitePath: true },
  { code: 'KeyR', degree: 17, isWhitePath: true },
  { code: 'KeyT', degree: 19, isWhitePath: true },
  { code: 'KeyY', degree: 21, isWhitePath: true },
  { code: 'KeyU', degree: 23, isWhitePath: true },
  { code: 'KeyI', degree: 24, isWhitePath: true },
  { code: 'KeyO', degree: 26, isWhitePath: true },
  { code: 'KeyP', degree: 28, isWhitePath: true },

  // Extra lower notes on Z row
  { code: 'KeyZ', degree: -5, isWhitePath: true }, // won't play as note — reserved? Actually Z/X are octave. Use B,N,M
  { code: 'KeyV', degree: -3, isWhitePath: true },
  { code: 'KeyB', degree: -1, isWhitePath: true },
  { code: 'KeyN', degree: 1, isWhitePath: true },
  { code: 'KeyM', degree: 3, isWhitePath: true },
  { code: 'Comma', degree: 6, isWhitePath: true },
  { code: 'Period', degree: 8, isWhitePath: true },
  { code: 'Slash', degree: 10, isWhitePath: true },
]

/** Codes reserved for modifiers / transport — not playable notes */
export const RESERVED_CODES = new Set([
  'ShiftLeft',
  'ShiftRight',
  'Space',
  'KeyX', // octave up — Z is conflicting; use Bracket for octave
  'BracketLeft',
  'BracketRight',
  'Minus',
  'Equal',
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
  'Digit7',
  'Digit8',
  'Backquote', // # / sharp alternate
  'Quote', // dedicated sharp key (#)
  'Tab',
  'Escape',
  'Slash', // conflict — Slash is in layout; keep Enter for help
  'Enter',
  'Backslash',
])

/**
 * Refined default: avoid Z/X as notes (octave controls), avoid Slash conflict with help.
 * Base MIDI for degree 0 = C4 (60) when octaveOffset = 0.
 */
export const PLAYABLE_LAYOUT: KeyLayoutEntry[] = [
  // Home row — primary white keys C4..E5 path
  { code: 'KeyA', degree: 0, isWhitePath: true },
  { code: 'KeyS', degree: 2, isWhitePath: true },
  { code: 'KeyD', degree: 4, isWhitePath: true },
  { code: 'KeyF', degree: 5, isWhitePath: true },
  { code: 'KeyG', degree: 7, isWhitePath: true },
  { code: 'KeyH', degree: 9, isWhitePath: true },
  { code: 'KeyJ', degree: 11, isWhitePath: true },
  { code: 'KeyK', degree: 12, isWhitePath: true },
  { code: 'KeyL', degree: 14, isWhitePath: true },
  { code: 'Semicolon', degree: 16, isWhitePath: true },

  // Top row — higher register
  { code: 'KeyQ', degree: 12, isWhitePath: true },
  { code: 'KeyW', degree: 14, isWhitePath: true },
  { code: 'KeyE', degree: 16, isWhitePath: true },
  { code: 'KeyR', degree: 17, isWhitePath: true },
  { code: 'KeyT', degree: 19, isWhitePath: true },
  { code: 'KeyY', degree: 21, isWhitePath: true },
  { code: 'KeyU', degree: 23, isWhitePath: true },
  { code: 'KeyI', degree: 24, isWhitePath: true },
  { code: 'KeyO', degree: 26, isWhitePath: true },
  { code: 'KeyP', degree: 28, isWhitePath: true },

  // Bottom row — lower register (Z/X reserved for octave)
  { code: 'KeyC', degree: -7, isWhitePath: true },
  { code: 'KeyV', degree: -5, isWhitePath: true },
  { code: 'KeyB', degree: -3, isWhitePath: true },
  { code: 'KeyN', degree: -1, isWhitePath: true },
  { code: 'KeyM', degree: 1, isWhitePath: true },
  { code: 'Comma', degree: 3, isWhitePath: true },
  { code: 'Period', degree: 6, isWhitePath: true },
]

export const BASE_MIDI = 60 // C4

export function codeDisplayLabel(code: string): string {
  const map: Record<string, string> = {
    KeyA: 'A',
    KeyS: 'S',
    KeyD: 'D',
    KeyF: 'F',
    KeyG: 'G',
    KeyH: 'H',
    KeyJ: 'J',
    KeyK: 'K',
    KeyL: 'L',
    Semicolon: ';',
    KeyQ: 'Q',
    KeyW: 'W',
    KeyE: 'E',
    KeyR: 'R',
    KeyT: 'T',
    KeyY: 'Y',
    KeyU: 'U',
    KeyI: 'I',
    KeyO: 'O',
    KeyP: 'P',
    KeyC: 'C',
    KeyV: 'V',
    KeyB: 'B',
    KeyN: 'N',
    KeyM: 'M',
    Comma: ',',
    Period: '.',
    Quote: '#',
    Backquote: '`',
    Space: 'Space',
    KeyZ: 'Z',
    KeyX: 'X',
    BracketLeft: '[',
    BracketRight: ']',
  }
  return map[code] ?? code.replace(/^Key/, '')
}

export function layoutToMidiMap(
  layout: KeyLayoutEntry[],
  octaveOffset: number,
  leftHanded: boolean,
  remap: Record<string, string>,
): Map<string, number> {
  const entries = leftHanded ? [...layout].reverse() : layout
  const map = new Map<string, number>()
  for (const entry of entries) {
    const code = remap[entry.code] ?? entry.code
    const midi = BASE_MIDI + entry.degree + octaveOffset * 12
    map.set(code, midi)
  }
  return map
}

export function midiFromLayoutCode(
  code: string,
  layoutMap: Map<string, number>,
  sharp: boolean,
): number | null {
  const base = layoutMap.get(code)
  if (base == null) return null
  return sharp ? base + 1 : base
}
