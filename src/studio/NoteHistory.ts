import type { NoteEvent } from '../types'
import { createId } from '../types'

const MAX_HISTORY = 50

export class NoteHistory {
  private past: NoteEvent[][] = []
  private future: NoteEvent[][] = []
  private present: NoteEvent[] = []

  get notes(): NoteEvent[] {
    return this.present.map((n) => ({ ...n }))
  }

  get canUndo(): boolean {
    return this.past.length > 0
  }

  get canRedo(): boolean {
    return this.future.length > 0
  }

  set(notes: NoteEvent[], pushHistory = true): void {
    if (pushHistory) {
      this.past.push(this.present.map((n) => ({ ...n })))
      if (this.past.length > MAX_HISTORY) this.past.shift()
      this.future = []
    }
    this.present = notes.map((n) => ({ ...n }))
  }

  replaceSilent(notes: NoteEvent[]): void {
    this.present = notes.map((n) => ({ ...n }))
  }

  undo(): NoteEvent[] | null {
    if (!this.canUndo) return null
    this.future.push(this.present.map((n) => ({ ...n })))
    this.present = this.past.pop()!
    return this.notes
  }

  redo(): NoteEvent[] | null {
    if (!this.canRedo) return null
    this.past.push(this.present.map((n) => ({ ...n })))
    this.present = this.future.pop()!
    return this.notes
  }

  updateNote(id: string, patch: Partial<NoteEvent>): NoteEvent[] {
    this.set(
      this.present.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      true,
    )
    return this.notes
  }

  deleteNotes(ids: string[]): NoteEvent[] {
    const idSet = new Set(ids)
    this.set(
      this.present.filter((n) => !idSet.has(n.id)),
      true,
    )
    return this.notes
  }

  addNote(partial: Omit<NoteEvent, 'id'> & { id?: string }): NoteEvent[] {
    const note: NoteEvent = { ...partial, id: partial.id ?? createId('roll') }
    this.set([...this.present, note], true)
    return this.notes
  }
}

export const noteHistory = new NoteHistory()
