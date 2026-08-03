import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import * as Tone from 'tone'
import { audioEngine } from '../audio/AudioEngine'
import { DEMO_SONGS } from '../data/demos'
import { KeyboardMapper } from '../input/KeyboardMapper'
import { metronome } from '../studio/Metronome'
import { noteHistory } from '../studio/NoteHistory'
import { playbackEngine } from '../studio/PlaybackEngine'
import { recorder } from '../studio/Recorder'
import {
  clampOctave,
  clampVelocity,
  loadPrefs,
  loadTake,
  savePrefs,
  saveTake,
  type PrefPatch,
} from './prefs'
import type {
  AppMode,
  NoteEvent,
  PanelId,
  RecordState,
  SessionPrefs,
} from '../types'

interface StudioContextValue {
  mode: AppMode
  setMode: (m: AppMode) => void
  panel: PanelId
  setPanel: (p: PanelId) => void
  prefs: SessionPrefs
  patchPrefs: (p: PrefPatch) => void
  audioReady: boolean
  ensureAudio: () => Promise<void>
  activeNotes: Set<number>
  guideNotes: Set<number>
  sharpHeld: boolean
  sustainHeld: boolean
  notes: NoteEvent[]
  setNotesFromExternal: (notes: NoteEvent[], pushHistory?: boolean) => void
  recordState: RecordState
  isPlaying: boolean
  playheadBeats: number
  loopA: number | null
  loopB: number | null
  setLoop: (a: number | null, b: number | null) => void
  muteGuide: boolean
  setMuteGuide: (v: boolean) => void
  showHelp: boolean
  setShowHelp: (v: boolean) => void
  statusMessage: string | null
  flashStatus: (msg: string) => void
  // actions
  playPause: () => Promise<void>
  stopTransport: () => void
  toggleRecord: () => Promise<void>
  clearTake: () => void
  undo: () => void
  redo: () => void
  applyQuantize: () => void
  loadDemo: (id: string) => Promise<void>
  updateNote: (id: string, patch: Partial<NoteEvent>) => void
  deleteSelectedNotes: (ids: string[]) => void
  addRollNote: (note: Omit<NoteEvent, 'id'>) => void
  selectedIds: Set<string>
  setSelectedIds: (ids: Set<string>) => void
  practiceTitle: string | null
}

const StudioContext = createContext<StudioContextValue | null>(null)

function useTransportPlaying(): boolean {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const id = window.setInterval(() => {
      setPlaying(Tone.getTransport().state === 'started')
    }, 100)
    return () => clearInterval(id)
  }, [])
  return playing
}

function usePlayhead(isPlaying: boolean): number {
  const [beats, setBeats] = useState(0)
  useEffect(() => {
    if (!isPlaying) return
    let raf = 0
    const tick = () => {
      const [bars, b, six] = Tone.getTransport()
        .position.toString()
        .split(':')
        .map(Number)
      setBeats(bars * 4 + b + six / 4)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [isPlaying])
  return beats
}

export function StudioProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode>('landing')
  const [panel, setPanel] = useState<PanelId>(null)
  const [prefs, setPrefs] = useState<SessionPrefs>(() => loadPrefs())
  const [audioReady, setAudioReady] = useState(false)
  const [activeNotes, setActiveNotes] = useState<Set<number>>(() => new Set())
  const [guideNotes, setGuideNotes] = useState<Set<number>>(() => new Set())
  const [sharpHeld, setSharpHeld] = useState(false)
  const [sustainHeld, setSustainHeld] = useState(false)
  const [notes, setNotes] = useState<NoteEvent[]>([])
  const [recordState, setRecordState] = useState<RecordState>('idle')
  const [muteGuide, setMuteGuideState] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [loopA, setLoopA] = useState<number | null>(null)
  const [loopB, setLoopB] = useState<number | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [practiceTitle, setPracticeTitle] = useState<string | null>(null)
  const statusTimer = useRef<number | null>(null)
  const mapperRef = useRef<KeyboardMapper | null>(null)
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const isPlaying = useTransportPlaying()
  const playheadBeats = usePlayhead(isPlaying)

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg)
    if (statusTimer.current) window.clearTimeout(statusTimer.current)
    statusTimer.current = window.setTimeout(() => setStatusMessage(null), 2200)
  }, [])

  const patchPrefs = useCallback((p: PrefPatch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...p }
      if (p.instrumentParams) {
        next.instrumentParams = { ...prev.instrumentParams, ...p.instrumentParams, adsr: { ...prev.instrumentParams.adsr, ...p.instrumentParams.adsr } }
      }
      if (p.effects) {
        next.effects = { ...prev.effects, ...p.effects }
      }
      savePrefs(next)
      return next
    })
  }, [])

  const ensureAudio = useCallback(async () => {
    await audioEngine.start()
    setAudioReady(true)
    audioEngine.setInstrument(prefsRef.current.instrumentId, prefsRef.current.instrumentParams)
    audioEngine.setEffects(prefsRef.current.effects)
    Tone.getTransport().bpm.value = prefsRef.current.bpm
  }, [])

  const setNotesFromExternal = useCallback((n: NoteEvent[], pushHistory = true) => {
    noteHistory.set(n, pushHistory)
    setNotes(noteHistory.notes)
    recorder.setNotes(n)
    saveTake(n)
  }, [])

  // Sync prefs → engine
  useEffect(() => {
    if (!audioReady) return
    audioEngine.setInstrument(prefs.instrumentId, prefs.instrumentParams)
  }, [prefs.instrumentId, audioReady]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!audioReady) return
    audioEngine.setInstrumentParams(prefs.instrumentParams)
  }, [prefs.instrumentParams, audioReady])

  useEffect(() => {
    if (!audioReady) return
    audioEngine.setEffects(prefs.effects)
  }, [prefs.effects, audioReady])

  useEffect(() => {
    Tone.getTransport().bpm.value = prefs.bpm
  }, [prefs.bpm])

  useEffect(() => {
    recorder.setQuantize(prefs.quantize)
  }, [prefs.quantize])

  useEffect(() => {
    metronome.setTimeSignature(prefs.timeSignature[0])
    if (prefs.metronomeOn) metronome.start()
    else metronome.stop()
  }, [prefs.metronomeOn, prefs.timeSignature])

  // Active note listeners
  useEffect(() => {
    return audioEngine.onNotes((midi, on) => {
      setActiveNotes((prev) => {
        if (midi < 0) return new Set()
        const next = new Set(prev)
        if (on) next.add(midi)
        else next.delete(midi)
        return next
      })
    })
  }, [])

  useEffect(() => {
    return playbackEngine.subscribe(setGuideNotes)
  }, [])

  useEffect(() => {
    return recorder.subscribe((n, state) => {
      setRecordState(state)
      if (state === 'recording' || state === 'stopped') {
        noteHistory.replaceSilent(n)
        setNotes(n)
        saveTake(n)
      }
    })
  }, [])

  // Keyboard mapper — Free Play / studio only (Typealong has its own engine)
  useEffect(() => {
    if (mode === 'landing' || mode === 'typealong') {
      mapperRef.current?.detach()
      return
    }
    const mapper = new KeyboardMapper({
      getOctaveOffset: () => prefsRef.current.octaveOffset,
      getVelocity: () => prefsRef.current.velocity,
      getLeftHanded: () => prefsRef.current.leftHanded,
      getRemap: () => prefsRef.current.keyRemap,
      enabled: () => !showHelp,
      onControl: (action) => {
        switch (action) {
          case 'octaveDown':
            patchPrefs({ octaveOffset: clampOctave(prefsRef.current.octaveOffset - 1) })
            flashStatus(`Octave ${prefsRef.current.octaveOffset - 1}`)
            break
          case 'octaveUp':
            patchPrefs({ octaveOffset: clampOctave(prefsRef.current.octaveOffset + 1) })
            flashStatus(`Octave ${prefsRef.current.octaveOffset + 1}`)
            break
          case 'velocityDown':
            patchPrefs({ velocity: clampVelocity(prefsRef.current.velocity - 0.1) })
            break
          case 'velocityUp':
            patchPrefs({ velocity: clampVelocity(prefsRef.current.velocity + 0.1) })
            break
          case 'sustainOn':
            setSustainHeld(true)
            break
          case 'sustainOff':
            setSustainHeld(false)
            break
          case 'sharpOn':
            setSharpHeld(true)
            break
          case 'sharpOff':
            setSharpHeld(false)
            break
          case 'help':
            setShowHelp(true)
            break
          case 'toggleRecord':
            void toggleRecordRef.current()
            break
          case 'playPause':
            void playPauseRef.current()
            break
        }
      },
    })
    mapper.attach()
    mapperRef.current = mapper
    return () => mapper.detach()
  }, [mode, showHelp, patchPrefs, flashStatus])

  useEffect(() => {
    mapperRef.current?.refreshLayout()
  }, [prefs.octaveOffset, prefs.leftHanded, prefs.keyRemap])

  // Loop A-B
  useEffect(() => {
    const transport = Tone.getTransport()
    if (loopA != null && loopB != null && loopB > loopA) {
      transport.loop = true
      transport.loopStart = loopA * Tone.Time('4n').toSeconds()
      transport.loopEnd = loopB * Tone.Time('4n').toSeconds()
    } else {
      transport.loop = false
    }
  }, [loopA, loopB])

  // Global ? help shortcut (Free Play / studio)
  useEffect(() => {
    if (mode === 'landing' || mode === 'typealong') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' || (e.code === 'Slash' && e.shiftKey)) {
        const t = e.target
        if (t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) {
          return
        }
        e.preventDefault()
        setShowHelp((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode])

  // Restore last take once
  useEffect(() => {
    const take = loadTake()
    if (take?.notes?.length) {
      noteHistory.replaceSilent(take.notes)
      setNotes(take.notes)
    }
  }, [])

  const playPauseRef = useRef<() => Promise<void>>(async () => {})
  const toggleRecordRef = useRef<() => Promise<void>>(async () => {})

  const stopTransport = useCallback(() => {
    Tone.getTransport().stop()
    Tone.getTransport().position = 0
    playbackEngine.clear()
    audioEngine.releaseAll()
    if (recorder.getState() === 'recording') recorder.stop()
  }, [])

  const playPause = useCallback(async () => {
    await ensureAudio()
    const transport = Tone.getTransport()
    if (transport.state === 'started') {
      transport.pause()
      audioEngine.releaseAll()
      return
    }
    // Reschedule current notes for playback
    playbackEngine.setMuteGuide(muteGuide)
    playbackEngine.schedule(noteHistory.notes)
    transport.start()
  }, [ensureAudio, muteGuide])

  const toggleRecord = useCallback(async () => {
    await ensureAudio()
    const state = recorder.getState()
    if (state === 'recording') {
      recorder.stop()
      flashStatus('Recording saved')
      return
    }
    // arm and start
    playbackEngine.clear()
    Tone.getTransport().position = 0
    recorder.arm()
    recorder.start()
    if (Tone.getTransport().state !== 'started') {
      Tone.getTransport().start()
    }
    flashStatus('Recording…')
  }, [ensureAudio, flashStatus])

  playPauseRef.current = playPause
  toggleRecordRef.current = toggleRecord

  const clearTake = useCallback(() => {
    recorder.clear()
    noteHistory.set([], true)
    setNotes([])
    playbackEngine.clear()
    setPracticeTitle(null)
    flashStatus('Cleared')
  }, [flashStatus])

  const undo = useCallback(() => {
    const n = noteHistory.undo()
    if (n) {
      setNotes(n)
      recorder.setNotes(n)
      saveTake(n)
    }
  }, [])

  const redo = useCallback(() => {
    const n = noteHistory.redo()
    if (n) {
      setNotes(n)
      recorder.setNotes(n)
      saveTake(n)
    }
  }, [])

  const applyQuantize = useCallback(() => {
    const q = prefs.quantize
    if (q === 'off') {
      flashStatus('Pick a quantize grid first')
      return
    }
    recorder.applyQuantize(q)
    const n = recorder.getNotes()
    noteHistory.set(n, true)
    setNotes(n)
    flashStatus(`Quantized to ${q}`)
  }, [prefs.quantize, flashStatus])

  const loadDemo = useCallback(
    async (id: string) => {
      await ensureAudio()
      const demo = DEMO_SONGS.find((d) => d.id === id)
      if (!demo?.notes) return
      stopTransport()
      setNotesFromExternal(demo.notes, true)
      patchPrefs({ bpm: demo.bpm })
      setPracticeTitle(demo.title)
      setMode('practice')
      setPanel(null)
      playbackEngine.setMuteGuide(muteGuide)
      playbackEngine.schedule(demo.notes)
      flashStatus(`Loaded “${demo.title}”`)
    },
    [ensureAudio, stopTransport, setNotesFromExternal, patchPrefs, muteGuide, flashStatus],
  )

  const updateNote = useCallback((id: string, patch: Partial<NoteEvent>) => {
    const n = noteHistory.updateNote(id, patch)
    setNotes(n)
    recorder.setNotes(n)
    saveTake(n)
  }, [])

  const deleteSelectedNotes = useCallback((ids: string[]) => {
    const n = noteHistory.deleteNotes(ids)
    setNotes(n)
    recorder.setNotes(n)
    saveTake(n)
    setSelectedIds(new Set())
  }, [])

  const addRollNote = useCallback((note: Omit<NoteEvent, 'id'>) => {
    const n = noteHistory.addNote(note)
    setNotes(n)
    recorder.setNotes(n)
    saveTake(n)
  }, [])

  const setMuteGuide = useCallback((v: boolean) => {
    setMuteGuideState(v)
    playbackEngine.setMuteGuide(v)
  }, [])

  const setLoop = useCallback((a: number | null, b: number | null) => {
    setLoopA(a)
    setLoopB(b)
  }, [])

  const value = useMemo<StudioContextValue>(
    () => ({
      mode,
      setMode,
      panel,
      setPanel,
      prefs,
      patchPrefs,
      audioReady,
      ensureAudio,
      activeNotes,
      guideNotes,
      sharpHeld,
      sustainHeld,
      notes,
      setNotesFromExternal,
      recordState,
      isPlaying,
      playheadBeats,
      loopA,
      loopB,
      setLoop,
      muteGuide,
      setMuteGuide,
      showHelp,
      setShowHelp,
      statusMessage,
      flashStatus,
      playPause,
      stopTransport,
      toggleRecord,
      clearTake,
      undo,
      redo,
      applyQuantize,
      loadDemo,
      updateNote,
      deleteSelectedNotes,
      addRollNote,
      selectedIds,
      setSelectedIds,
      practiceTitle,
    }),
    [
      mode,
      panel,
      prefs,
      patchPrefs,
      audioReady,
      ensureAudio,
      activeNotes,
      guideNotes,
      sharpHeld,
      sustainHeld,
      notes,
      setNotesFromExternal,
      recordState,
      isPlaying,
      playheadBeats,
      loopA,
      loopB,
      setLoop,
      muteGuide,
      setMuteGuide,
      showHelp,
      statusMessage,
      flashStatus,
      playPause,
      stopTransport,
      toggleRecord,
      clearTake,
      undo,
      redo,
      applyQuantize,
      loadDemo,
      updateNote,
      deleteSelectedNotes,
      addRollNote,
      selectedIds,
      practiceTitle,
    ],
  )

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used within StudioProvider')
  return ctx
}
