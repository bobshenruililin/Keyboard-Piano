import { DEMO_SONGS } from '../../data/demos'
import { useStudio } from '../../state/StudioContext'
import styles from './Panel.module.css'

export function LibraryPanel() {
  const {
    setPanel,
    loadDemo,
    muteGuide,
    setMuteGuide,
    loopA,
    loopB,
    setLoop,
    playheadBeats,
    flashStatus,
  } = useStudio()

  return (
    <aside className={styles.panel} aria-label="Song library">
      <div className={styles.header}>
        <h2>Library</h2>
        <button type="button" className={styles.close} onClick={() => setPanel(null)} aria-label="Close">
          ×
        </button>
      </div>
      <p className={styles.sub}>
        Demo pieces and practice tools. Import your own MIDI from the transport bar.
      </p>

      <div className={styles.list}>
        {DEMO_SONGS.map((song) => (
          <button
            key={song.id}
            type="button"
            className={styles.card}
            onClick={() => void loadDemo(song.id)}
          >
            <span className={styles.cardName}>{song.title}</span>
            <span className={styles.cardTag}>
              {song.composer} · {song.bpm} BPM
            </span>
            <span className={styles.demoDiff}>{song.difficulty}</span>
            <span className={styles.cardTag}>{song.description}</span>
          </button>
        ))}
      </div>

      <p className={styles.sectionTitle}>Practice</p>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={muteGuide}
          onChange={(e) => setMuteGuide(e.target.checked)}
        />
        Mute guide playback (highlights only)
      </label>

      <div className={styles.fieldRow}>
        <button
          type="button"
          className={styles.card}
          onClick={() => {
            setLoop(playheadBeats, loopB)
            flashStatus(`Loop A @ ${playheadBeats.toFixed(2)}`)
          }}
        >
          <span className={styles.cardName}>Set loop A</span>
          <span className={styles.cardTag}>
            {loopA == null ? 'Not set' : loopA.toFixed(2)}
          </span>
        </button>
        <button
          type="button"
          className={styles.card}
          onClick={() => {
            setLoop(loopA, playheadBeats)
            flashStatus(`Loop B @ ${playheadBeats.toFixed(2)}`)
          }}
        >
          <span className={styles.cardName}>Set loop B</span>
          <span className={styles.cardTag}>
            {loopB == null ? 'Not set' : loopB.toFixed(2)}
          </span>
        </button>
      </div>
      <button
        type="button"
        className={styles.card}
        onClick={() => {
          setLoop(null, null)
          flashStatus('Loop cleared')
        }}
      >
        <span className={styles.cardName}>Clear A–B loop</span>
      </button>
    </aside>
  )
}
