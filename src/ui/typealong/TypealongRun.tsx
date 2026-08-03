import { useEffect, useMemo, useRef, useState } from 'react'
import { INSTRUMENTS } from '../../audio/instruments/presets'
import { getInstrument } from '../../audio/instruments/presets'
import { audioEngine } from '../../audio/AudioEngine'
import {
  typealongEngine,
  type TypealongMode,
  type TypealongSnapshot,
} from '../../typealong/TypealongEngine'
import type { PreparedSong } from '../../typealong/SongSource'
import type { InstrumentId } from '../../types'
import { midiToNoteName } from '../../types'
import styles from './TypealongRun.module.css'

interface Props {
  song: PreparedSong
  mode: TypealongMode
  onExit: () => void
  onFinished: (snap: TypealongSnapshot) => void
  onHome: () => void
}

export function TypealongRun({ song, mode, onExit, onFinished, onHome }: Props) {
  const [snap, setSnap] = useState<TypealongSnapshot>(() => typealongEngine.snapshot())
  const [instrumentId, setInstrumentId] = useState<InstrumentId>('concertPiano')
  const finishedRef = useRef(false)
  const onFinishedRef = useRef(onFinished)
  onFinishedRef.current = onFinished

  useEffect(() => {
    finishedRef.current = false
    typealongEngine.load(song.paragraph.tokens, mode)
    typealongEngine.attach()
    const unsub = typealongEngine.subscribe((s) => {
      setSnap(s)
      if (s.done && !finishedRef.current) {
        finishedRef.current = true
        typealongEngine.detach()
        onFinishedRef.current(s)
      }
    })
    return () => {
      unsub()
      typealongEngine.detach()
      audioEngine.releaseAll()
    }
  }, [song, mode])

  useEffect(() => {
    if (!audioEngine.isReady) return
    const def = getInstrument(instrumentId)
    audioEngine.setInstrument(instrumentId, def.defaultParams)
  }, [instrumentId])

  const noteTokens = useMemo(
    () => song.paragraph.tokens.filter((t) => t.kind === 'note'),
    [song],
  )
  const typedNotes = useMemo(() => {
    let count = 0
    for (let i = 0; i < snap.caret && i < snap.tokens.length; i++) {
      if (snap.tokens[i].kind === 'note') count++
    }
    return count
  }, [snap])

  const progress = noteTokens.length ? (typedNotes / noteTokens.length) * 100 : 0
  const current = snap.current
  const accuracy =
    snap.score.correct + snap.score.misses === 0
      ? 100
      : Math.round((snap.score.correct / (snap.score.correct + snap.score.misses)) * 100)

  let highlightIndex = snap.caret
  while (
    highlightIndex < snap.tokens.length &&
    snap.tokens[highlightIndex].kind !== 'note'
  ) {
    highlightIndex++
  }

  return (
    <div className={styles.run}>
      <header className={styles.header}>
        <button type="button" className={styles.brand} onClick={onHome}>
          Keytone
        </button>
        <span className={styles.title}>{song.title}</span>
        <span className={styles.meta}>
          {song.composer} · {mode}
        </span>
        <div className={styles.spacer} />
        <select
          className={styles.select}
          aria-label="Instrument"
          value={instrumentId}
          onChange={(e) => setInstrumentId(e.target.value as InstrumentId)}
        >
          {INSTRUMENTS.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={styles.btn}
          onClick={() => {
            finishedRef.current = false
            typealongEngine.reset()
            typealongEngine.attach()
          }}
        >
          Restart
        </button>
        <button type="button" className={styles.btn} onClick={onExit}>
          Songs
        </button>
      </header>

      <div className={styles.main}>
        <div className={styles.stats}>
          <span>
            Progress <strong>{typedNotes}/{noteTokens.length}</strong>
          </span>
          <span>
            Accuracy <strong>{accuracy}%</strong>
          </span>
          <span>
            Streak <strong>{snap.score.streak}</strong>
          </span>
          <span>
            Misses <strong>{snap.score.misses}</strong>
          </span>
        </div>

        <div className={styles.progress} aria-hidden>
          <div className={styles.progressBar} style={{ width: `${progress}%` }} />
        </div>

        <div
          className={styles.paragraph}
          role="textbox"
          aria-readonly
          aria-label="Typealong paragraph"
        >
          {snap.tokens.map((t, i) => {
            let cls = styles.upcoming
            if (i < snap.caret) cls = styles.typed
            else if (i === highlightIndex) cls = styles.current
            return (
              <span key={`${i}-${t.char}`} className={cls}>
                {t.char === ' ' ? '\u00a0' : t.char}
              </span>
            )
          })}
        </div>

        {current && (
          <p className={styles.hint}>
            Type <kbd>{current.char}</kbd>
            {current.needsSharp && (
              <span className={styles.hintSharp}> (hold Shift)</span>
            )}
            {current.midi != null && <> → {midiToNoteName(current.midi)}</>}
          </p>
        )}

        <p className={styles.legend}>
          Uppercase = sharp (Shift). Spaces are rests — skip them automatically.
          Wrong key counts as a miss; stay on the character until it&apos;s right.
        </p>
      </div>
    </div>
  )
}
