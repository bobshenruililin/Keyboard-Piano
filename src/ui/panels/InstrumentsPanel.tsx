import { INSTRUMENTS } from '../../audio/instruments/presets'
import { useStudio } from '../../state/StudioContext'
import type { InstrumentId } from '../../types'
import styles from './Panel.module.css'

export function InstrumentsPanel() {
  const { prefs, patchPrefs, setPanel, flashStatus } = useStudio()

  const select = (id: InstrumentId) => {
    const def = INSTRUMENTS.find((i) => i.id === id)!
    patchPrefs({
      instrumentId: id,
      instrumentParams: {
        ...def.defaultParams,
        adsr: { ...def.defaultParams.adsr },
      },
    })
    flashStatus(def.name)
  }

  const p = prefs.instrumentParams
  const fx = prefs.effects

  return (
    <aside className={styles.panel} aria-label="Instrument rack">
      <div className={styles.header}>
        <h2>Tones</h2>
        <button type="button" className={styles.close} onClick={() => setPanel(null)} aria-label="Close">
          ×
        </button>
      </div>
      <p className={styles.sub}>Swap timbres instantly. Shape ADSR and the FX bus.</p>

      <div className={styles.list}>
        {INSTRUMENTS.map((inst) => (
          <button
            key={inst.id}
            type="button"
            className={`${styles.card} ${prefs.instrumentId === inst.id ? styles.cardActive : ''}`}
            onClick={() => select(inst.id)}
          >
            <span className={styles.cardName}>{inst.name}</span>
            <span className={styles.cardTag}>{inst.tagline}</span>
          </button>
        ))}
      </div>

      <p className={styles.sectionTitle}>Envelope</p>
      {(
        [
          ['attack', 'Attack', 0.001, 2],
          ['decay', 'Decay', 0.01, 2],
          ['sustain', 'Sustain', 0, 1],
          ['release', 'Release', 0.01, 3],
        ] as const
      ).map(([key, label, min, max]) => (
        <label key={key} className={styles.field}>
          {label}
          <input
            type="range"
            min={min}
            max={max}
            step={0.01}
            value={p.adsr[key]}
            onChange={(e) =>
              patchPrefs({
                instrumentParams: {
                  ...p,
                  adsr: { ...p.adsr, [key]: Number(e.target.value) },
                },
              })
            }
          />
        </label>
      ))}

      <label className={styles.field}>
        Filter cutoff
        <input
          type="range"
          min={200}
          max={8000}
          step={10}
          value={p.filterCutoff}
          onChange={(e) =>
            patchPrefs({
              instrumentParams: { ...p, filterCutoff: Number(e.target.value) },
            })
          }
        />
      </label>
      <label className={styles.field}>
        Presence
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={p.presence}
          onChange={(e) =>
            patchPrefs({
              instrumentParams: { ...p, presence: Number(e.target.value) },
            })
          }
        />
      </label>

      <p className={styles.sectionTitle}>FX bus</p>
      {(
        [
          ['reverb', 'Reverb'],
          ['delay', 'Delay'],
          ['chorus', 'Chorus'],
          ['filter', 'Brightness'],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className={styles.field}>
          {label}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={fx[key]}
            onChange={(e) =>
              patchPrefs({ effects: { ...fx, [key]: Number(e.target.value) } })
            }
          />
        </label>
      ))}
    </aside>
  )
}
