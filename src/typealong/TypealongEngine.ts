import { audioEngine } from '../audio/AudioEngine'
import type { TypeToken } from './notesToParagraph'

export type TypealongMode = 'practice' | 'challenge'

export interface TypealongScore {
  correct: number
  misses: number
  streak: number
  maxStreak: number
  startedAt: number | null
  finishedAt: number | null
}

export interface TypealongSnapshot {
  caret: number
  tokens: TypeToken[]
  score: TypealongScore
  done: boolean
  mode: TypealongMode
  current: TypeToken | null
}

type Listener = (snap: TypealongSnapshot) => void

function emptyScore(): TypealongScore {
  return {
    correct: 0,
    misses: 0,
    streak: 0,
    maxStreak: 0,
    startedAt: null,
    finishedAt: null,
  }
}

/**
 * Drives a Typealong run: accept keydowns, score, play notes on hits.
 */
export class TypealongEngine {
  private tokens: TypeToken[] = []
  private caret = 0
  private score = emptyScore()
  private mode: TypealongMode = 'practice'
  private listeners = new Set<Listener>()
  private bound = false
  private velocity = 0.8
  private activeMidi: number | null = null

  load(tokens: TypeToken[], mode: TypealongMode = 'practice'): void {
    this.tokens = tokens
    this.caret = 0
    this.score = emptyScore()
    this.mode = mode
    this.releaseActive()
    this.emit()
  }

  setMode(mode: TypealongMode): void {
    this.mode = mode
    this.emit()
  }

  setVelocity(v: number): void {
    this.velocity = v
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn)
    fn(this.snapshot())
    return () => this.listeners.delete(fn)
  }

  snapshot(): TypealongSnapshot {
    const noteTokens = this.tokens.filter((t) => t.kind === 'note')
    const done =
      noteTokens.length > 0 && this.caret >= this.tokens.length
    return {
      caret: this.caret,
      tokens: this.tokens,
      score: { ...this.score },
      done,
      mode: this.mode,
      current: this.currentNoteToken(),
    }
  }

  private emit(): void {
    const snap = this.snapshot()
    for (const l of this.listeners) l(snap)
  }

  /** Advance past spaces/newlines to next note (or end). */
  private skipWhitespace(): void {
    while (this.caret < this.tokens.length && this.tokens[this.caret].kind !== 'note') {
      this.caret++
    }
  }

  private currentNoteToken(): TypeToken | null {
    this.skipWhitespace()
    if (this.caret >= this.tokens.length) return null
    const t = this.tokens[this.caret]
    return t.kind === 'note' ? t : null
  }

  attach(): void {
    if (this.bound) return
    window.addEventListener('keydown', this.onKeyDown, { capture: true })
    window.addEventListener('keyup', this.onKeyUp, { capture: true })
    this.bound = true
  }

  detach(): void {
    if (!this.bound) return
    window.removeEventListener('keydown', this.onKeyDown, { capture: true })
    window.removeEventListener('keyup', this.onKeyUp, { capture: true })
    this.releaseActive()
    this.bound = false
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
  }

  private releaseActive(): void {
    if (this.activeMidi != null) {
      audioEngine.noteOff(this.activeMidi)
      this.activeMidi = null
    }
  }

  private onKeyUp = (e: KeyboardEvent): void => {
    if (this.isTypingTarget(e.target)) return
    // Release note when key lifts
    if (this.activeMidi != null && e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') {
      this.releaseActive()
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.isTypingTarget(e.target)) return
    if (e.repeat) return
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Quote' || e.code === 'Backquote') {
      return
    }
    // Ignore pure modifiers / navigation
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (['Tab', 'Escape', 'Enter', 'Space', 'Backspace'].includes(e.code)) {
      if (e.code === 'Space') e.preventDefault()
      return
    }

    const token = this.currentNoteToken()
    if (!token || this.snapshot().done) return

    e.preventDefault()

    const match = this.matches(e, token)
    if (!this.score.startedAt) this.score.startedAt = Date.now()

    if (match) {
      void audioEngine.start().then(() => {
        this.releaseActive()
        if (token.midi != null) {
          audioEngine.noteOn(token.midi, this.velocity)
          this.activeMidi = token.midi
        }
      })
      this.score.correct++
      this.score.streak++
      this.score.maxStreak = Math.max(this.score.maxStreak, this.score.streak)
      this.caret++
      this.skipWhitespace()
      if (this.currentNoteToken() == null) {
        this.score.finishedAt = Date.now()
        this.caret = this.tokens.length
      }
      this.emit()
    } else {
      this.score.misses++
      this.score.streak = 0
      // Practice: stay on token; Challenge: also stay (accuracy-first, no skip)
      this.emit()
    }
  }

  private matches(e: KeyboardEvent, token: TypeToken): boolean {
    if (!token.code) return false
    if (e.code !== token.code) return false
    if (token.needsSharp) return e.shiftKey
    return !e.shiftKey
  }

  accuracy(): number {
    const total = this.score.correct + this.score.misses
    if (total === 0) return 100
    return Math.round((this.score.correct / total) * 100)
  }

  charsPerMinute(): number {
    if (!this.score.startedAt) return 0
    const end = this.score.finishedAt ?? Date.now()
    const minutes = (end - this.score.startedAt) / 60000
    if (minutes <= 0) return 0
    return Math.round(this.score.correct / minutes)
  }

  reset(): void {
    this.caret = 0
    this.score = emptyScore()
    this.releaseActive()
    this.emit()
  }
}

export const typealongEngine = new TypealongEngine()
