import styles from './Landing.module.css'
import { PianoKeyboard } from './PianoKeyboard'
import { useStudio } from '../state/StudioContext'

export function Landing() {
  const { setMode, ensureAudio } = useStudio()

  const openTypealong = async () => {
    await ensureAudio()
    setMode('typealong')
  }

  const openFreePlay = async () => {
    await ensureAudio()
    setMode('freeplay')
  }

  return (
    <div className={styles.landing}>
      <div className={styles.landingHero}>
        <header>
          <h1 className={styles.brand}>Keytone</h1>
          <p className={styles.tagline}>
            Type the song. Hear the music. Songs become paragraphs of keyboard
            characters — each key is a note. It doesn&apos;t need to mean anything
            as language. It needs to sound right under your fingers.
          </p>
          <div className={styles.ctaRow}>
            <button type="button" className={styles.ctaPrimary} onClick={() => void openTypealong()}>
              Play a song
            </button>
            <button type="button" className={styles.ctaSecondary} onClick={() => void openFreePlay()}>
              Free play
            </button>
          </div>
          <p className={styles.a11yNote}>
            Typealong turns melodies into fingering scripts (lowercase = natural,
            Shift/UPPERCASE = sharp). Free play is the open piano studio for
            composers. No music hardware required.
          </p>
        </header>

        <div className={styles.heroKeybed} aria-hidden="true">
          <p className={styles.heroHint}>Your keyboard is the instrument</p>
          <PianoKeyboard interactive={false} compact />
        </div>
      </div>
    </div>
  )
}
