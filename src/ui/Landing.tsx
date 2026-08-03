import styles from './Landing.module.css'
import { PianoKeyboard } from './PianoKeyboard'
import { useStudio } from '../state/StudioContext'

export function Landing() {
  const { setMode, ensureAudio, setPanel } = useStudio()

  const openStudio = async (openLibrary = false) => {
    await ensureAudio()
    setMode('studio')
    if (openLibrary) setPanel('library')
  }

  return (
    <div className={styles.landing}>
      <div className={styles.landingHero}>
        <header>
          <h1 className={styles.brand}>Keytone</h1>
          <p className={styles.tagline}>
            Your keyboard is already an instrument. Type notes, hold Shift for
            sharps, record ideas, and import music — built for typists and
            composers alike.
          </p>
          <div className={styles.ctaRow}>
            <button type="button" className={styles.ctaPrimary} onClick={() => void openStudio()}>
              Open Studio
            </button>
            <button
              type="button"
              className={styles.ctaSecondary}
              onClick={() => void openStudio(true)}
            >
              Try a demo song
            </button>
          </div>
          <p className={styles.a11yNote}>
            No music hardware required. Home-row keys play white notes; Shift or{' '}
            <kbd>&apos;</kbd> sharpens. Space sustains. Works entirely in your
            browser.
          </p>
        </header>

        <div className={styles.heroKeybed} aria-hidden="true">
          <p className={styles.heroHint}>Full-bleed keybed — press Open Studio to play</p>
          <PianoKeyboard interactive={false} compact />
        </div>
      </div>
    </div>
  )
}
