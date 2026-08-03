import { useEffect } from 'react'
import { useStudio } from '../state/StudioContext'
import styles from './HelpOverlay.module.css'

const ROWS: [string, string][] = [
  ['A–;', 'Home-row notes (C and up)'],
  ['Q–P', 'Upper register'],
  ['C–.', 'Lower register'],
  ['Shift or \'', 'Sharp (#) — raise by semitone'],
  ['Space', 'Sustain pedal'],
  ['Z / X', 'Octave down / up'],
  ['[ / ]', 'Velocity softer / louder'],
  ['?', 'This help overlay'],
  ['Ctrl/⌘ + R', 'Toggle record'],
  ['Ctrl/⌘ + Enter', 'Play / pause'],
]

export function HelpOverlay() {
  const { showHelp, setShowHelp } = useStudio()

  useEffect(() => {
    if (!showHelp) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === '?' || e.code === 'Slash') {
        setShowHelp(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showHelp, setShowHelp])

  if (!showHelp) return null

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={() => setShowHelp(false)}
    >
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <h2>Play with your keyboard</h2>
        <p>
          Keytone maps typing keys to a piano. Hold Shift (or the apostrophe key)
          like a # accidental. Everything runs in the browser — no install.
        </p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Key</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([k, v]) => (
              <tr key={k}>
                <td>
                  <kbd>{k}</kbd>
                </td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.closeRow}>
          <button type="button" className={styles.closeBtn} onClick={() => setShowHelp(false)}>
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
