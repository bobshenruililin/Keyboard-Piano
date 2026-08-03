import { useMemo, useState } from 'react'
import { INSTRUMENTS } from '../../audio/instruments/presets'
import { audioEngine } from '../../audio/AudioEngine'
import { SongSource } from '../../typealong/SongSource'
import type { CatalogSong } from '../../typealong/catalog'
import type { PreparedSong } from '../../typealong/SongSource'
import type { TypealongMode } from '../../typealong/TypealongEngine'
import { useStudio } from '../../state/StudioContext'
import styles from './SongPicker.module.css'

interface Props {
  onStart: (song: PreparedSong, mode: TypealongMode) => void
}

export function SongPicker({ onStart }: Props) {
  const { setMode, ensureAudio } = useStudio()
  const [query, setQuery] = useState('')
  const [mode, setPlayMode] = useState<TypealongMode>('practice')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const songs = useMemo(() => SongSource.search(query), [query])

  const startSong = async (meta: CatalogSong) => {
    setError(null)
    setLoading(true)
    try {
      await ensureAudio()
      const prepared = await SongSource.getById(meta.id)
      if (!prepared || prepared.paragraph.noteCount === 0) {
        throw new Error('Could not build a typing paragraph for this song.')
      }
      onStart(prepared, mode)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load song')
    } finally {
      setLoading(false)
    }
  }

  const onUpload = async (file: File) => {
    setError(null)
    setLoading(true)
    try {
      await ensureAudio()
      const prepared = await SongSource.fromMidiFile(file)
      if (prepared.paragraph.noteCount === 0) {
        throw new Error('No playable melody found in that MIDI file.')
      }
      onStart(prepared, mode)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.picker}>
      <div className={styles.top}>
        <button type="button" className={styles.brand} onClick={() => setMode('landing')}>
          Keytone
        </button>
        <div className={styles.spacer} />
        <button type="button" className={styles.linkBtn} onClick={() => void ensureAudio().then(() => setMode('freeplay'))}>
          Free play
        </button>
      </div>

      <h1>Pick a song to type</h1>
      <p className={styles.sub}>
        Each song becomes a paragraph of keyboard characters. Type them — lowercase
        is a natural note, <strong>UPPERCASE</strong> means hold Shift (sharp). It
        doesn&apos;t have to make sense as words. It makes music.
      </p>

      <div className={styles.searchRow}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search title, composer, tags…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search songs"
        />
        <select
          className={styles.search}
          style={{ flex: '0 0 auto', width: 'auto' }}
          value={mode}
          onChange={(e) => setPlayMode(e.target.value as TypealongMode)}
          aria-label="Play mode"
        >
          <option value="practice">Practice</option>
          <option value="challenge">Challenge</option>
        </select>
        <label className={styles.upload}>
          {loading ? 'Loading…' : 'Upload MIDI'}
          <input
            type="file"
            accept=".mid,.midi,audio/midi"
            disabled={loading}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void onUpload(f)
              e.target.value = ''
            }}
          />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {songs.length === 0 ? (
        <p className={styles.empty}>No songs match “{query}”.</p>
      ) : (
        <div className={styles.grid}>
          {songs.map((s) => (
            <button
              key={s.id}
              type="button"
              className={styles.card}
              disabled={loading}
              onClick={() => void startSong(s)}
            >
              <span className={styles.cardTitle}>{s.title}</span>
              <span className={styles.cardMeta}>
                {s.composer} · {s.bpm} BPM
              </span>
              <span className={styles.cardDesc}>{s.description}</span>
              <span
                className={`${styles.diff} ${s.difficulty === 'challenge' ? styles.diffChallenge : ''}`}
              >
                {s.difficulty}
              </span>
            </button>
          ))}
        </div>
      )}

      <p className={styles.empty} style={{ fontSize: '0.8rem' }}>
        Tones available in-run: {INSTRUMENTS.map((i) => i.name).join(', ')}. Audio:{' '}
        {audioEngine.isReady ? 'ready' : 'starts on first note'}.
      </p>
    </div>
  )
}
