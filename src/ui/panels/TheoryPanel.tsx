import { useMemo } from 'react'
import {
  detectChord,
  diatonicChords,
  SCALE_MODE_LABELS,
} from '../../studio/MusicTheory'
import { useStudio } from '../../state/StudioContext'
import { NOTE_NAMES, type NoteName, type ScaleMode } from '../../types'
import styles from './Panel.module.css'

export function TheoryPanel() {
  const { prefs, patchPrefs, setPanel, activeNotes } = useStudio()

  const chord = useMemo(
    () => detectChord([...activeNotes]),
    [activeNotes],
  )

  const diatonic = useMemo(
    () => diatonicChords(prefs.scaleRoot, prefs.scaleMode),
    [prefs.scaleRoot, prefs.scaleMode],
  )

  return (
    <aside className={styles.panel} aria-label="Music theory helpers">
      <div className={styles.header}>
        <h2>Theory</h2>
        <button type="button" className={styles.close} onClick={() => setPanel(null)} aria-label="Close">
          ×
        </button>
      </div>
      <p className={styles.sub}>
        Scale highlights on the keybed, live chord readout, and diatonic suggestions.
      </p>

      <p className={styles.sectionTitle}>Held chord</p>
      <div className={styles.chordReadout} aria-live="polite">
        {chord ?? '—'}
      </div>

      <div className={styles.fieldRow}>
        <label className={styles.field}>
          Key
          <select
            className={styles.select}
            value={prefs.scaleRoot}
            onChange={(e) => patchPrefs({ scaleRoot: e.target.value as NoteName })}
          >
            {NOTE_NAMES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Mode
          <select
            className={styles.select}
            value={prefs.scaleMode}
            onChange={(e) => patchPrefs({ scaleMode: e.target.value as ScaleMode })}
          >
            {(Object.keys(SCALE_MODE_LABELS) as ScaleMode[]).map((m) => (
              <option key={m} value={m}>
                {SCALE_MODE_LABELS[m]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.check}>
        <input
          type="checkbox"
          checked={prefs.showScaleHighlight}
          onChange={(e) => patchPrefs({ showScaleHighlight: e.target.checked })}
        />
        Highlight scale on keyboard
      </label>

      <p className={styles.sectionTitle}>Diatonic chords</p>
      <div className={styles.chipRow}>
        {diatonic.map((c) => (
          <span key={c} className={styles.chip}>
            {c}
          </span>
        ))}
      </div>
    </aside>
  )
}
