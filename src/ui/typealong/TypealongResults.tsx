import type { TypealongSnapshot } from '../../typealong/TypealongEngine'
import type { PreparedSong } from '../../typealong/SongSource'
import { typealongEngine } from '../../typealong/TypealongEngine'
import styles from './Results.module.css'

interface Props {
  song: PreparedSong
  snap: TypealongSnapshot
  onAgain: () => void
  onSongs: () => void
  onFreePlay: () => void
}

export function TypealongResults({ song, snap, onAgain, onSongs, onFreePlay }: Props) {
  const accuracy =
    snap.score.correct + snap.score.misses === 0
      ? 100
      : Math.round((snap.score.correct / (snap.score.correct + snap.score.misses)) * 100)
  const cpm = typealongEngine.charsPerMinute()

  return (
    <div className={styles.results}>
      <div className={styles.card}>
        <h1>Song complete</h1>
        <p className={styles.song}>
          {song.title}
          <br />
          <span style={{ fontSize: '0.85rem' }}>{song.composer}</span>
        </p>
        <div className={styles.grid}>
          <div className={styles.stat}>
            <strong>{accuracy}%</strong>
            <span>Accuracy</span>
          </div>
          <div className={styles.stat}>
            <strong>{snap.score.maxStreak}</strong>
            <span>Best streak</span>
          </div>
          <div className={styles.stat}>
            <strong>{snap.score.correct}</strong>
            <span>Notes hit</span>
          </div>
          <div className={styles.stat}>
            <strong>{cpm}</strong>
            <span>Notes / min</span>
          </div>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={onAgain}>
            Play again
          </button>
          <button type="button" className={styles.secondary} onClick={onSongs}>
            Another song
          </button>
          <button type="button" className={styles.secondary} onClick={onFreePlay}>
            Free play studio
          </button>
        </div>
      </div>
    </div>
  )
}
