import { audioEngine } from '../audio/AudioEngine'
import { MAX_MIDI, MIN_MIDI } from '../types'
import {
  layoutToMidiMap,
  midiFromLayoutCode,
  PLAYABLE_LAYOUT,
} from './keyLayout'

export interface KeyboardMapperOptions {
  getOctaveOffset: () => number
  getVelocity: () => number
  getLeftHanded: () => boolean
  getRemap: () => Record<string, string>
  onControl?: (action: KeyboardControlAction) => void
  enabled?: () => boolean
}

export type KeyboardControlAction =
  | 'octaveDown'
  | 'octaveUp'
  | 'velocityDown'
  | 'velocityUp'
  | 'toggleMetronome'
  | 'toggleRecord'
  | 'playPause'
  | 'help'
  | 'sustainOn'
  | 'sustainOff'
  | 'sharpOn'
  | 'sharpOff'

/**
 * Maps typing keys to notes with Shift/' as sharp modifier and Space as sustain.
 */
export class KeyboardMapper {
  private readonly pressed = new Map<string, number>()
  private sharp = false
  private bound = false
  private opts: KeyboardMapperOptions
  private layoutMap = new Map<string, number>()

  constructor(opts: KeyboardMapperOptions) {
    this.opts = opts
    this.refreshLayout()
  }

  setOptions(opts: Partial<KeyboardMapperOptions>): void {
    this.opts = { ...this.opts, ...opts }
    this.refreshLayout()
  }

  refreshLayout(): void {
    this.layoutMap = layoutToMidiMap(
      PLAYABLE_LAYOUT,
      this.opts.getOctaveOffset(),
      this.opts.getLeftHanded(),
      this.opts.getRemap(),
    )
  }

  attach(): void {
    if (this.bound) return
    window.addEventListener('keydown', this.onKeyDown, { capture: true })
    window.addEventListener('keyup', this.onKeyUp, { capture: true })
    window.addEventListener('blur', this.onBlur)
    this.bound = true
  }

  detach(): void {
    if (!this.bound) return
    window.removeEventListener('keydown', this.onKeyDown, { capture: true })
    window.removeEventListener('keyup', this.onKeyUp, { capture: true })
    window.removeEventListener('blur', this.onBlur)
    this.releaseAll()
    this.bound = false
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      target.isContentEditable
    )
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.isTypingTarget(e.target)) return
    if (this.opts.enabled && !this.opts.enabled()) return
    if (e.repeat) return

    const code = e.code

    // Sharp modifiers
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Quote' || code === 'Backquote') {
      e.preventDefault()
      this.sharp = true
      this.opts.onControl?.('sharpOn')
      return
    }

    // Sustain
    if (code === 'Space') {
      e.preventDefault()
      audioEngine.setSustain(true)
      this.opts.onControl?.('sustainOn')
      return
    }

    // Octave Z / X
    if (code === 'KeyZ') {
      e.preventDefault()
      this.opts.onControl?.('octaveDown')
      return
    }
    if (code === 'KeyX') {
      e.preventDefault()
      this.opts.onControl?.('octaveUp')
      return
    }

    // Velocity
    if (code === 'BracketLeft') {
      e.preventDefault()
      this.opts.onControl?.('velocityDown')
      return
    }
    if (code === 'BracketRight') {
      e.preventDefault()
      this.opts.onControl?.('velocityUp')
      return
    }

    // Transport helpers
    if (code === 'KeyR' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      this.opts.onControl?.('toggleRecord')
      return
    }
    if (code === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      this.opts.onControl?.('playPause')
      return
    }
    if (code === 'Slash' && e.shiftKey) {
      // handled globally for help toggle
      return
    }

    this.refreshLayout()
    let midi = midiFromLayoutCode(code, this.layoutMap, this.sharp)
    if (midi == null) return

    e.preventDefault()
    midi = Math.max(MIN_MIDI, Math.min(MAX_MIDI, midi))
    if (this.pressed.has(code)) return

    const velocity = this.opts.getVelocity()
    this.pressed.set(code, midi)
    void audioEngine.start().then(() => {
      audioEngine.noteOn(midi!, velocity)
    })
  }

  private onKeyUp = (e: KeyboardEvent): void => {
    if (this.isTypingTarget(e.target)) return
    const code = e.code

    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Quote' || code === 'Backquote') {
      // Only clear sharp if no other sharp keys held — simplify: clear
      this.sharp = e.shiftKey
      if (!this.sharp) this.opts.onControl?.('sharpOff')
      return
    }

    if (code === 'Space') {
      e.preventDefault()
      audioEngine.setSustain(false)
      this.opts.onControl?.('sustainOff')
      return
    }

    const midi = this.pressed.get(code)
    if (midi == null) return
    e.preventDefault()
    this.pressed.delete(code)
    audioEngine.noteOff(midi)
  }

  private onBlur = (): void => {
    this.releaseAll()
    this.sharp = false
    audioEngine.setSustain(false)
  }

  releaseAll(): void {
    for (const midi of this.pressed.values()) {
      audioEngine.noteOff(midi)
    }
    this.pressed.clear()
    audioEngine.releaseAll()
  }

  getPressedMidis(): number[] {
    return [...this.pressed.values()]
  }
}
