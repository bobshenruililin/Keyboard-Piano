import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useStudio } from '../state/StudioContext'
import styles from './PianoRoll.module.css'

const LOW = 36
const HIGH = 96
const ROW_H = 8
const BEAT_W = 48

export function PianoRoll() {
  const {
    notes,
    playheadBeats,
    isPlaying,
    selectedIds,
    setSelectedIds,
    updateNote,
    deleteSelectedNotes,
    addRollNote,
    loopA,
    loopB,
  } = useStudio()

  const rollRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    id: string
    startX: number
    origStart: number
  } | null>(null)

  const endBeats = useMemo(() => {
    const max = notes.reduce((m, n) => Math.max(m, n.startBeats + n.durationBeats), 16)
    return Math.max(32, Math.ceil(max / 4) * 4 + 8)
  }, [notes])

  const width = endBeats * BEAT_W
  const height = (HIGH - LOW + 1) * ROW_H

  const yForMidi = (midi: number) => (HIGH - midi) * ROW_H

  // Keep middle-C / current notes in view
  useEffect(() => {
    const el = rollRef.current
    if (!el) return
    const focusMidi =
      notes.length > 0
        ? Math.round(notes.reduce((s, n) => s + n.midi, 0) / notes.length)
        : 64
    const targetY = yForMidi(focusMidi) - el.clientHeight / 2
    el.scrollTop = Math.max(0, targetY)
  }, [notes])

  // Follow playhead horizontally while playing
  useEffect(() => {
    if (!isPlaying) return
    const el = rollRef.current
    if (!el) return
    const x = playheadBeats * BEAT_W
    const left = el.scrollLeft
    const right = left + el.clientWidth
    if (x < left + 40 || x > right - 80) {
      el.scrollLeft = Math.max(0, x - el.clientWidth * 0.25)
    }
  }, [playheadBeats, isPlaying])

  const onBgDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left + (rollRef.current?.scrollLeft ?? 0)
      const y = e.clientY - rect.top + (rollRef.current?.scrollTop ?? 0)
      const startBeats = Math.round((x / BEAT_W) * 4) / 4
      const midi = Math.round(HIGH - y / ROW_H)
      if (midi < LOW || midi > HIGH) return
      addRollNote({
        midi,
        velocity: 0.75,
        startBeats: Math.max(0, startBeats),
        durationBeats: 1,
      })
    },
    [addRollNote],
  )

  const bars = Math.ceil(endBeats / 4)

  return (
    <div
      ref={rollRef}
      className={styles.roll}
      style={{ ['--beat-w' as string]: `${BEAT_W}px` }}
      onKeyDown={(e) => {
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault()
          deleteSelectedNotes([...selectedIds])
        }
      }}
      tabIndex={0}
      aria-label="Piano roll editor"
    >
      <p className={styles.hint}>
        Double-click to add · drag to move · Delete to remove · Undo in transport
      </p>
      <div
        className={styles.canvas}
        style={{ width, height }}
        onDoubleClick={onBgDoubleClick}
      >
        <div className={styles.grid} style={{ width, height }} />
        {Array.from({ length: bars + 1 }, (_, i) => (
          <div
            key={i}
            className={styles.barLine}
            style={{ left: i * 4 * BEAT_W }}
          />
        ))}
        {loopA != null && loopB != null && loopB > loopA && (
          <div
            className={styles.loopRegion}
            style={{
              left: loopA * BEAT_W,
              width: (loopB - loopA) * BEAT_W,
            }}
          />
        )}
        {notes.map((n) => {
          const selected = selectedIds.has(n.id)
          return (
            <button
              key={n.id}
              type="button"
              className={`${styles.note} ${selected ? styles.noteSelected : ''}`}
              style={{
                left: n.startBeats * BEAT_W,
                top: yForMidi(n.midi),
                width: Math.max(4, n.durationBeats * BEAT_W - 2),
                opacity: 0.5 + n.velocity * 0.5,
              }}
              aria-label={`Note ${n.midi}`}
              onClick={(e) => {
                e.stopPropagation()
                if (e.shiftKey) {
                  const next = new Set(selectedIds)
                  if (next.has(n.id)) next.delete(n.id)
                  else next.add(n.id)
                  setSelectedIds(next)
                } else {
                  setSelectedIds(new Set([n.id]))
                }
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                dragRef.current = {
                  id: n.id,
                  startX: e.clientX,
                  origStart: n.startBeats,
                }
              }}
              onPointerMove={(e) => {
                const d = dragRef.current
                if (!d || d.id !== n.id) return
                const dx = e.clientX - d.startX
                const beats = Math.round((d.origStart + dx / BEAT_W) * 4) / 4
                updateNote(n.id, { startBeats: Math.max(0, beats) })
              }}
              onPointerUp={() => {
                dragRef.current = null
              }}
            />
          )
        })}
        {(isPlaying || playheadBeats > 0) && (
          <div
            className={styles.playhead}
            style={{ left: playheadBeats * BEAT_W }}
          />
        )}
      </div>
    </div>
  )
}
