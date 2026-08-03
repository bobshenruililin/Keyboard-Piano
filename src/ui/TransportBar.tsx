import { useStudio } from '../state/StudioContext'
import type { QuantizeGrid } from '../types'
import { downloadBlob, exportNotesToMidi, parseMidiFile } from '../studio/MidiIO'
import { bounceNotesToWav } from '../studio/WavExport'
import styles from './TransportBar.module.css'

export function TransportBar() {
  const {
    prefs,
    patchPrefs,
    mode,
    setMode,
    setPanel,
    panel,
    playPause,
    stopTransport,
    toggleRecord,
    clearTake,
    undo,
    redo,
    applyQuantize,
    recordState,
    isPlaying,
    sharpHeld,
    sustainHeld,
    statusMessage,
    notes,
    flashStatus,
    setNotesFromExternal,
    ensureAudio,
    practiceTitle,
  } = useStudio()

  const onImportMidi = async (file: File) => {
    await ensureAudio()
    const { notes: imported, bpm, name } = await parseMidiFile(file)
    setNotesFromExternal(imported, true)
    patchPrefs({ bpm: Math.round(bpm) })
    setMode('practice')
    flashStatus(`Imported “${name}”`)
  }

  const onExportMidi = () => {
    if (!notes.length) {
      flashStatus('Nothing to export')
      return
    }
    const blob = exportNotesToMidi(notes, { bpm: prefs.bpm, name: 'Keytone Performance' })
    downloadBlob(blob, 'keytone-performance.mid')
    flashStatus('MIDI downloaded')
  }

  const onExportWav = async () => {
    if (!notes.length) {
      flashStatus('Nothing to export')
      return
    }
    flashStatus('Rendering WAV…')
    try {
      await bounceNotesToWav(notes, {
        bpm: prefs.bpm,
        instrumentId: prefs.instrumentId,
        instrumentParams: prefs.instrumentParams,
        effects: prefs.effects,
      })
      flashStatus('WAV downloaded')
    } catch (e) {
      flashStatus(e instanceof Error ? e.message : 'Export failed')
    }
  }

  return (
    <header className={styles.bar}>
      <button
        type="button"
        className={styles.brandBtn}
        onClick={() => setMode('landing')}
        aria-label="Keytone home"
      >
        Keytone
      </button>

      {practiceTitle && mode === 'practice' && (
        <span className={styles.badge}>{practiceTitle}</span>
      )}

      <div className={styles.group}>
        <button type="button" className={styles.btn} onClick={() => void playPause()}>
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" className={styles.btn} onClick={stopTransport}>
          Stop
        </button>
        <button
          type="button"
          className={
            recordState === 'recording' ? styles.btnRecordActive : styles.btn
          }
          onClick={() => void toggleRecord()}
          aria-pressed={recordState === 'recording'}
        >
          {recordState === 'recording' ? 'Stop Rec' : 'Record'}
        </button>
      </div>

      <div className={styles.sep} />

      <div className={styles.meter}>
        <label htmlFor="bpm">BPM</label>
        <input
          id="bpm"
          type="number"
          min={40}
          max={240}
          value={prefs.bpm}
          onChange={(e) => patchPrefs({ bpm: Number(e.target.value) || 100 })}
          style={{ width: 56 }}
        />
      </div>

      <div className={styles.meter}>
        <label htmlFor="metro">Metro</label>
        <input
          id="metro"
          type="checkbox"
          checked={prefs.metronomeOn}
          onChange={(e) => patchPrefs({ metronomeOn: e.target.checked })}
        />
      </div>

      <select
        className={styles.select}
        aria-label="Quantize"
        value={prefs.quantize}
        onChange={(e) => patchPrefs({ quantize: e.target.value as QuantizeGrid })}
      >
        <option value="off">Quantize off</option>
        <option value="1/4">1/4</option>
        <option value="1/8">1/8</option>
        <option value="1/16">1/16</option>
      </select>
      <button type="button" className={styles.btn} onClick={applyQuantize}>
        Snap
      </button>

      <div className={styles.sep} />

      <div className={styles.group}>
        <button type="button" className={styles.btn} onClick={undo}>
          Undo
        </button>
        <button type="button" className={styles.btn} onClick={redo}>
          Redo
        </button>
        <button type="button" className={styles.btnDanger} onClick={clearTake}>
          Clear
        </button>
      </div>

      <div className={styles.sep} />

      <div className={styles.group}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => setMode('typealong')}
        >
          Typealong
        </button>
        <button
          type="button"
          className={panel === 'instruments' ? styles.btnActive : styles.btn}
          onClick={() => setPanel(panel === 'instruments' ? null : 'instruments')}
        >
          Tones
        </button>
        <button
          type="button"
          className={panel === 'theory' ? styles.btnActive : styles.btn}
          onClick={() => setPanel(panel === 'theory' ? null : 'theory')}
        >
          Theory
        </button>
        <button
          type="button"
          className={panel === 'library' ? styles.btnActive : styles.btn}
          onClick={() => setPanel(panel === 'library' ? null : 'library')}
        >
          Library
        </button>
        <button
          type="button"
          className={panel === 'settings' ? styles.btnActive : styles.btn}
          onClick={() => setPanel(panel === 'settings' ? null : 'settings')}
        >
          Settings
        </button>
      </div>

      <div className={styles.sep} />

      <div className={styles.group}>
        <label className={styles.btn} style={{ cursor: 'pointer' }}>
          Import MIDI
          <input
            type="file"
            accept=".mid,.midi,audio/midi"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void onImportMidi(f)
              e.target.value = ''
            }}
          />
        </label>
        <button type="button" className={styles.btn} onClick={onExportMidi}>
          Export MIDI
        </button>
        <button type="button" className={styles.btn} onClick={() => void onExportWav()}>
          Export WAV
        </button>
      </div>

      <div className={styles.spacer} />

      {sharpHeld && <span className={styles.badgeSharp}>♯ Sharp</span>}
      {sustainHeld && <span className={styles.badgeSustain}>Sustain</span>}

      <div className={styles.meter}>
        <span>Oct {prefs.octaveOffset >= 0 ? `+${prefs.octaveOffset}` : prefs.octaveOffset}</span>
        <span>Vel {Math.round(prefs.velocity * 100)}</span>
      </div>

      {statusMessage && <span className={styles.status}>{statusMessage}</span>}
    </header>
  )
}
