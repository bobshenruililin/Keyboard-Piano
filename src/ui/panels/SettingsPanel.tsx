import { PLAYABLE_LAYOUT, codeDisplayLabel } from '../../input/keyLayout'
import { useStudio } from '../../state/StudioContext'
import { clampOctave, clampVelocity } from '../../state/prefs'
import type { NoteLabelMode } from '../../types'
import { midiToNoteName } from '../../types'
import { BASE_MIDI } from '../../input/keyLayout'
import styles from './Panel.module.css'

export function SettingsPanel() {
  const { prefs, patchPrefs, setPanel, setShowHelp } = useStudio()

  return (
    <aside className={styles.panel} aria-label="Settings">
      <div className={styles.header}>
        <h2>Settings</h2>
        <button type="button" className={styles.close} onClick={() => setPanel(null)} aria-label="Close">
          ×
        </button>
      </div>

      <label className={styles.field}>
        Octave offset
        <input
          type="range"
          min={-3}
          max={3}
          step={1}
          value={prefs.octaveOffset}
          onChange={(e) =>
            patchPrefs({ octaveOffset: clampOctave(Number(e.target.value)) })
          }
        />
      </label>

      <label className={styles.field}>
        Velocity
        <input
          type="range"
          min={0.15}
          max={1}
          step={0.01}
          value={prefs.velocity}
          onChange={(e) =>
            patchPrefs({ velocity: clampVelocity(Number(e.target.value)) })
          }
        />
      </label>

      <label className={styles.field}>
        Note labels
        <select
          className={styles.select}
          value={prefs.noteLabels}
          onChange={(e) =>
            patchPrefs({ noteLabels: e.target.value as NoteLabelMode })
          }
        >
          <option value="none">Hidden</option>
          <option value="names">Note names</option>
          <option value="solfege">Solfege</option>
          <option value="midi">MIDI numbers</option>
        </select>
      </label>

      <label className={styles.check}>
        <input
          type="checkbox"
          checked={prefs.leftHanded}
          onChange={(e) => patchPrefs({ leftHanded: e.target.checked })}
        />
        Mirror layout (left-handed)
      </label>

      <button
        type="button"
        className={styles.card}
        onClick={() => setShowHelp(true)}
      >
        <span className={styles.cardName}>Keyboard shortcuts</span>
        <span className={styles.cardTag}>Press ? anytime</span>
      </button>

      <p className={styles.sectionTitle}>Default key map</p>
      <div className={styles.list}>
        {PLAYABLE_LAYOUT.map((entry) => {
          const midi = BASE_MIDI + entry.degree + prefs.octaveOffset * 12
          return (
            <div key={entry.code} className={styles.card} style={{ padding: '0.5rem 0.75rem' }}>
              <span className={styles.cardName}>
                {codeDisplayLabel(entry.code)} → {midiToNoteName(midi)}
              </span>
              <span className={styles.cardTag}>
                Hold Shift / &apos; for {midiToNoteName(midi + 1)}
              </span>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
