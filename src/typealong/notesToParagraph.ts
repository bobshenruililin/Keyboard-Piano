import {
  BASE_MIDI,
  PLAYABLE_LAYOUT,
  codeDisplayLabel,
  layoutToMidiMap,
} from '../input/keyLayout'
import type { NoteEvent } from '../types'

export interface TypeToken {
  kind: 'note' | 'space' | 'newline'
  /** Display character in the paragraph (uppercase = needs sharp) */
  char: string
  /** KeyboardEvent.code for the physical key */
  code?: string
  needsSharp?: boolean
  midi?: number
  /** Original melody midi before octave snap (for reference) */
  sourceMidi?: number
  durationBeats?: number
  startBeats?: number
}

export interface ParagraphResult {
  tokens: TypeToken[]
  /** Human-readable paragraph string */
  text: string
  /** Only note tokens */
  noteCount: number
  octaveOffsetUsed: number
}

interface MidiBinding {
  code: string
  char: string
  midi: number
  needsSharp: boolean
}

/** Build all reachable midis at a given octave offset (natural + sharp). */
function bindingsForOctave(octaveOffset: number): MidiBinding[] {
  const map = layoutToMidiMap(PLAYABLE_LAYOUT, octaveOffset, false, {})
  const out: MidiBinding[] = []
  for (const [code, midi] of map) {
    const label = codeDisplayLabel(code)
    const char = label.length === 1 ? label.toLowerCase() : label
    out.push({ code, char, midi, needsSharp: false })
    out.push({ code, char, midi: midi + 1, needsSharp: true })
  }
  return out
}

/**
 * Find best key binding for a MIDI note across nearby octave offsets.
 */
export function midiToBinding(
  midi: number,
  preferredOctave = 0,
): { binding: MidiBinding; octaveOffset: number } | null {
  let best: { binding: MidiBinding; octaveOffset: number; dist: number } | null = null
  for (const oct of [preferredOctave, preferredOctave - 1, preferredOctave + 1, 0, -1, 1, -2, 2]) {
    const bindings = bindingsForOctave(oct)
    for (const b of bindings) {
      const dist = Math.abs(b.midi - midi)
      if (dist === 0) {
        return { binding: b, octaveOffset: oct }
      }
      if (!best || dist < best.dist || (dist === best.dist && Math.abs(oct) < Math.abs(best.octaveOffset))) {
        best = { binding: b, octaveOffset: oct, dist }
      }
    }
  }
  if (!best || best.dist > 0) {
    // Prefer exact pitch class match by shifting octaves of the note itself
    const pc = ((midi % 12) + 12) % 12
    for (const oct of [0, -1, 1, -2, 2]) {
      for (const b of bindingsForOctave(oct)) {
        if ((((b.midi % 12) + 12) % 12) === pc) {
          return { binding: { ...b, midi: b.midi }, octaveOffset: oct }
        }
      }
    }
  }
  return best ? { binding: best.binding, octaveOffset: best.octaveOffset } : null
}

const REST_GAP = 0.45
const NOTES_PER_LINE = 14

/**
 * Convert a monophonic melody into a typeable paragraph.
 * Lowercase char = natural key; UPPERCASE = same key with sharp modifier.
 */
export function notesToParagraph(
  notes: NoteEvent[],
  opts?: { preferredOctave?: number },
): ParagraphResult {
  const preferredOctave = opts?.preferredOctave ?? 0
  const tokens: TypeToken[] = []
  let noteCount = 0
  let octaveVotes = 0
  let octaveSum = 0
  let notesOnLine = 0

  for (let i = 0; i < notes.length; i++) {
    const n = notes[i]
    const prev = notes[i - 1]

    if (prev) {
      const gap = n.startBeats - (prev.startBeats + prev.durationBeats)
      if (gap >= REST_GAP) {
        tokens.push({ kind: 'space', char: ' ' })
      }
    }

    const hit = midiToBinding(n.midi, preferredOctave)
    if (!hit) continue

    const { binding, octaveOffset } = hit
    octaveVotes++
    octaveSum += octaveOffset

    // Display: uppercase when sharp needed; special chars stay as-is with a marker prefix
    let char = binding.char
    if (binding.needsSharp) {
      if (char.length === 1 && /[a-z]/.test(char)) {
        char = char.toUpperCase()
      } else {
        // e.g. `;` sharp → use a leading ^ convention then the char
        char = `^${char}`
      }
    }

    // Multi-char sharp encoding as single token with display
    if (char.startsWith('^')) {
      tokens.push({
        kind: 'note',
        char,
        code: binding.code,
        needsSharp: true,
        midi: binding.midi,
        sourceMidi: n.midi,
        durationBeats: n.durationBeats,
        startBeats: n.startBeats,
      })
    } else {
      tokens.push({
        kind: 'note',
        char,
        code: binding.code,
        needsSharp: binding.needsSharp,
        midi: binding.midi,
        sourceMidi: n.midi,
        durationBeats: n.durationBeats,
        startBeats: n.startBeats,
      })
    }

    noteCount++
    notesOnLine++
    if (notesOnLine >= NOTES_PER_LINE && i < notes.length - 1) {
      tokens.push({ kind: 'newline', char: '\n' })
      notesOnLine = 0
    }
  }

  const text = tokens.map((t) => t.char).join('')
  return {
    tokens,
    text,
    noteCount,
    octaveOffsetUsed: octaveVotes ? Math.round(octaveSum / octaveVotes) : 0,
  }
}

/** Resolve KeyboardEvent to whether it matches the expected token */
export function eventMatchesToken(
  e: KeyboardEvent,
  token: TypeToken,
): boolean {
  if (token.kind !== 'note' || !token.code) return false
  if (e.code !== token.code) return false
  const sharpHeld =
    e.shiftKey || e.code === 'Quote' || e.code === 'Backquote'
  // For uppercase tokens, sharp is required; for lowercase, sharp must be off
  // (except Shift used only for letter case on some layouts — we key off code + shiftKey)
  if (token.needsSharp) return e.shiftKey || sharpHeld
  // Natural: reject if shift held (would play sharp)
  return !e.shiftKey
}

export function expectedMidiForToken(token: TypeToken, octaveOffset = 0): number | null {
  if (token.kind !== 'note' || token.midi == null) return null
  // token.midi already includes the octave used at conversion time relative to BASE
  void octaveOffset
  void BASE_MIDI
  return token.midi
}
