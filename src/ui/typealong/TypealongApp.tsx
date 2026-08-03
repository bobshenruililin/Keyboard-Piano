import { useCallback, useState } from 'react'
import type { PreparedSong } from '../../typealong/SongSource'
import type { TypealongMode, TypealongSnapshot } from '../../typealong/TypealongEngine'
import { useStudio } from '../../state/StudioContext'
import { SongPicker } from './SongPicker'
import { TypealongRun } from './TypealongRun'
import { TypealongResults } from './TypealongResults'

type Phase = 'picker' | 'run' | 'results'

export function TypealongApp() {
  const { setMode, ensureAudio } = useStudio()
  const [phase, setPhase] = useState<Phase>('picker')
  const [song, setSong] = useState<PreparedSong | null>(null)
  const [playMode, setPlayMode] = useState<TypealongMode>('practice')
  const [lastSnap, setLastSnap] = useState<TypealongSnapshot | null>(null)

  const onStart = useCallback((s: PreparedSong, mode: TypealongMode) => {
    setSong(s)
    setPlayMode(mode)
    setLastSnap(null)
    setPhase('run')
  }, [])

  const onFinished = useCallback((snap: TypealongSnapshot) => {
    setLastSnap(snap)
    setPhase('results')
  }, [])

  if (phase === 'picker') {
    return <SongPicker onStart={onStart} />
  }

  if (phase === 'run' && song) {
    return (
      <TypealongRun
        song={song}
        mode={playMode}
        onExit={() => setPhase('picker')}
        onFinished={onFinished}
        onHome={() => setMode('landing')}
      />
    )
  }

  if (phase === 'results' && song && lastSnap) {
    return (
      <TypealongResults
        song={song}
        snap={lastSnap}
        onAgain={() => {
          setLastSnap(null)
          setPhase('run')
        }}
        onSongs={() => {
          setSong(null)
          setLastSnap(null)
          setPhase('picker')
        }}
        onFreePlay={() => {
          void ensureAudio().then(() => setMode('freeplay'))
        }}
      />
    )
  }

  return <SongPicker onStart={onStart} />
}
