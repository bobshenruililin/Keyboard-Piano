import { useStudio } from '../state/StudioContext'
import { getInstrument } from '../audio/instruments/presets'
import { HelpOverlay } from './HelpOverlay'
import { PianoKeyboard } from './PianoKeyboard'
import { PianoRoll } from './PianoRoll'
import { InstrumentsPanel } from './panels/InstrumentsPanel'
import { LibraryPanel } from './panels/LibraryPanel'
import { SettingsPanel } from './panels/SettingsPanel'
import { TheoryPanel } from './panels/TheoryPanel'
import { TransportBar } from './TransportBar'
import styles from './Studio.module.css'

export function Studio() {
  const { panel, prefs, mode, recordState, notes } = useStudio()
  const instrument = getInstrument(prefs.instrumentId)

  return (
    <div className={styles.studio}>
      <TransportBar />
      <div className={styles.body}>
        <div className={styles.main}>
          <PianoRoll />
          <div className={styles.statusStrip}>
            <span>
              Tone <strong>{instrument.name}</strong>
            </span>
            <span>
              Mode{' '}
              <strong>
                {mode === 'practice'
                  ? 'Practice'
                  : mode === 'freeplay'
                    ? 'Free play'
                    : 'Studio'}
              </strong>
            </span>
            <span>
              Notes <strong>{notes.length}</strong>
            </span>
            <span>
              Rec <strong>{recordState}</strong>
            </span>
            <span>Press ? for shortcuts</span>
          </div>
          <div className={styles.keybedSection}>
            <PianoKeyboard />
          </div>
        </div>
        {panel === 'instruments' && <InstrumentsPanel />}
        {panel === 'theory' && <TheoryPanel />}
        {panel === 'library' && <LibraryPanel />}
        {panel === 'settings' && <SettingsPanel />}
      </div>
      <HelpOverlay />
    </div>
  )
}
