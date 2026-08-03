import { useCallback, useMemo, useRef } from 'react'
import { audioEngine } from '../audio/AudioEngine'
import { useStudio } from '../state/StudioContext'
import { isBlackKey, midiToNoteName, NOTE_NAMES, SOLFEGE, type NoteLabelMode } from '../types'
import { midiInScale } from '../studio/MusicTheory'
import styles from './PianoKeyboard.module.css'

const START_MIDI = 48 // C3
const END_MIDI = 84 // C6

function labelFor(midi: number, mode: NoteLabelMode): string {
  if (mode === 'none') return ''
  if (mode === 'midi') return String(midi)
  if (mode === 'solfege') return SOLFEGE[((midi % 12) + 12) % 12]
  return NOTE_NAMES[((midi % 12) + 12) % 12]
}

interface Props {
  interactive?: boolean
  compact?: boolean
}

export function PianoKeyboard({ interactive = true, compact = false }: Props) {
  const {
    activeNotes,
    guideNotes,
    prefs,
    ensureAudio,
    audioReady,
  } = useStudio()
  const pointerNotes = useRef(new Map<number, number>())

  const whites = useMemo(() => {
    const list: number[] = []
    for (let m = START_MIDI; m <= END_MIDI; m++) {
      if (!isBlackKey(m)) list.push(m)
    }
    return list
  }, [])

  const blacks = useMemo(() => {
    const list: { midi: number; leftPct: number }[] = []
    whites.forEach((w, i) => {
      const next = w + 1
      if (next <= END_MIDI && isBlackKey(next)) {
        const left = ((i + 1) / whites.length) * 100 - 2.1
        list.push({ midi: next, leftPct: left })
      }
    })
    return list
  }, [whites])

  const play = useCallback(
    async (midi: number, pointerId: number) => {
      if (!interactive) return
      if (!audioReady) await ensureAudio()
      pointerNotes.current.set(pointerId, midi)
      audioEngine.noteOn(midi, prefs.velocity)
    },
    [interactive, audioReady, ensureAudio, prefs.velocity],
  )

  const release = useCallback((pointerId: number) => {
    const midi = pointerNotes.current.get(pointerId)
    if (midi == null) return
    pointerNotes.current.delete(pointerId)
    audioEngine.noteOff(midi)
  }, [])

  const showScale = prefs.showScaleHighlight

  return (
    <div
      className={`${styles.wrap} ${compact ? styles.wrapCompact : ''}`}
      role="group"
      aria-label="Piano keyboard"
    >
      <div className={styles.inner}>
        <div className={styles.whiteRow}>
          {whites.map((midi) => {
            const active = activeNotes.has(midi)
            const guide = guideNotes.has(midi)
            const inScale =
              showScale && midiInScale(midi, prefs.scaleRoot, prefs.scaleMode)
            return (
              <button
                key={midi}
                type="button"
                className={[
                  styles.white,
                  active ? styles.whiteActive : '',
                  guide ? styles.whiteGuide : '',
                  inScale ? styles.whiteScale : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={midiToNoteName(midi)}
                aria-pressed={active}
                disabled={!interactive}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  void play(midi, e.pointerId)
                }}
                onPointerUp={(e) => release(e.pointerId)}
                onPointerCancel={(e) => release(e.pointerId)}
              >
                <span className={styles.label}>{labelFor(midi, prefs.noteLabels)}</span>
              </button>
            )
          })}
        </div>
        <div className={styles.blackRow}>
          {blacks.map(({ midi, leftPct }) => {
            const active = activeNotes.has(midi)
            const guide = guideNotes.has(midi)
            const inScale =
              showScale && midiInScale(midi, prefs.scaleRoot, prefs.scaleMode)
            return (
              <button
                key={midi}
                type="button"
                className={[
                  styles.black,
                  active ? styles.blackActive : '',
                  guide ? styles.blackGuide : '',
                  inScale ? styles.blackScale : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ left: `${leftPct}%` }}
                aria-label={midiToNoteName(midi)}
                aria-pressed={active}
                disabled={!interactive}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  e.stopPropagation()
                  void play(midi, e.pointerId)
                }}
                onPointerUp={(e) => release(e.pointerId)}
                onPointerCancel={(e) => release(e.pointerId)}
              >
                <span className={styles.label}>{labelFor(midi, prefs.noteLabels)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
