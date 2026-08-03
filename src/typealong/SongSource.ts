import { parseMidiFile } from '../studio/MidiIO'
import type { NoteEvent } from '../types'
import { CATALOG, type CatalogSong } from './catalog'
import { extractMelody } from './extractMelody'
import { notesToParagraph, type ParagraphResult } from './notesToParagraph'

export interface PreparedSong {
  id: string
  title: string
  composer: string
  bpm: number
  difficulty: CatalogSong['difficulty'] | 'custom'
  tags: string[]
  description: string
  notes: NoteEvent[]
  melody: NoteEvent[]
  paragraph: ParagraphResult
}

async function resolveNotes(song: CatalogSong): Promise<NoteEvent[]> {
  if (song.notes?.length) return song.notes.map((n) => ({ ...n }))
  if (song.midiUrl) {
    const res = await fetch(song.midiUrl)
    if (!res.ok) throw new Error(`Failed to load ${song.midiUrl}`)
    const buf = await res.arrayBuffer()
    const parsed = await parseMidiFile(buf)
    return parsed.notes
  }
  return []
}

function prepare(
  meta: {
    id: string
    title: string
    composer: string
    bpm: number
    difficulty: PreparedSong['difficulty']
    tags: string[]
    description: string
  },
  notes: NoteEvent[],
): PreparedSong {
  const melody = extractMelody(notes)
  const paragraph = notesToParagraph(melody)
  return { ...meta, notes, melody, paragraph }
}

export const SongSource = {
  list(): CatalogSong[] {
    return CATALOG
  },

  search(query: string): CatalogSong[] {
    const q = query.trim().toLowerCase()
    if (!q) return CATALOG
    return CATALOG.filter((s) => {
      const hay = `${s.title} ${s.composer} ${s.tags.join(' ')} ${s.description}`.toLowerCase()
      return hay.includes(q)
    })
  },

  async getById(id: string): Promise<PreparedSong | null> {
    const song = CATALOG.find((s) => s.id === id)
    if (!song) return null
    const notes = await resolveNotes(song)
    return prepare(
      {
        id: song.id,
        title: song.title,
        composer: song.composer,
        bpm: song.bpm,
        difficulty: song.difficulty,
        tags: song.tags,
        description: song.description,
      },
      notes,
    )
  },

  async fromMidiFile(file: File): Promise<PreparedSong> {
    const { notes, bpm, name } = await parseMidiFile(file)
    return prepare(
      {
        id: `upload_${Date.now()}`,
        title: name || file.name.replace(/\.midi?$/i, ''),
        composer: 'Uploaded',
        bpm: Math.round(bpm) || 100,
        difficulty: 'custom',
        tags: ['upload'],
        description: 'Imported from your MIDI file.',
      },
      notes,
    )
  },
}
