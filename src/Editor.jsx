import { useEffect, useRef, useState } from 'react'
import {
  trackName,
  trackColor,
  controls,
  instrument,
  midi,
  scales,
  waves,
  appendMelody,
  tone,
  pitch,
  pack,
  volumeOf,
  effectOf,
  noteVolumes,
  noteEffects,
} from './project.js'
import { Icon } from './Controls.jsx'
export function Bars({ editor, onion, setOnion }) {
  const { song, bar, track, range, go, edit, clip, setClip } = editor
  const rows = song.notes[0],
    count = rows.length
  const [mode, setMode] = useState('all')
  const strip = useRef(null)
  useEffect(() => {
    const el = strip.current,
      btn = el.children[bar]
    const x = btn.offsetLeft - el.firstElementChild.offsetLeft
    if (
      x < el.scrollLeft ||
      x + btn.offsetWidth > el.scrollLeft + el.clientWidth
    )
      el.scrollLeft = x - el.clientWidth / 2
  }, [bar, count])
  function add(duplicate) {
    const at = duplicate ? bar + 1 : count
    edit(
      (s) => {
        for (const part of s.notes)
          part.splice(at, 0, duplicate ? part[bar].slice() : Array(16).fill(0))
      },
      { bar: at, half: 0 },
    )
  }
  function remove() {
    if (
      !confirm(
        'Hapus birama ' +
          (bar + 1) +
          ' dari semua trek? Birama berikutnya akan bergeser maju.',
      )
    )
      return
    const next =
      range &&
      range.map((v, i) =>
        Math.min(
          count - 2,
          v - Number(v > bar || (i === 1 && v === bar && range[0] < bar)),
        ),
      )
    edit((s) => s.notes.forEach((part) => part.splice(bar, 1)), {
      range: next,
      bar: Math.min(bar, count - 2),
      half: 0,
    })
  }
  function copy() {
    const all = mode === 'all'
    setClip({
      source: all ? null : track,
      number: bar + 1,
      rows: (all ? song.notes : [song.notes[track]]).map((part) =>
        part[bar].slice(),
      ),
    })
  }
  const allowed =
    clip && (clip.source === null || (clip.source === 3) === (track === 3))
  function paste() {
    edit((s) =>
      clip.rows.forEach((row, i) => {
        s.notes[clip.source === null ? i : track][bar] = row.slice()
      }),
    )
  }
  return (
    <>
      <div className="row">
        <h2>Editor nada</h2>
        <div className="space" />
        <small>BIRAMA</small>
        <div id="jump">
          <button
            aria-label="Birama sebelumnya"
            disabled={!bar}
            onClick={() => go(bar - 1)}
          >
            ‹
          </button>
          <select
            id="barChoice"
            aria-label="Pilih birama"
            value={bar}
            onChange={(e) => go(+e.target.value)}
          >
            {rows.map((_, i) => (
              <option key={i} value={i}>
                Birama {i + 1} / {count}
              </option>
            ))}
          </select>
          <button
            aria-label="Birama berikutnya"
            disabled={bar === count - 1}
            onClick={() => go(bar + 1)}
          >
            ›
          </button>
        </div>
        <div className="row" id="bars" ref={strip}>
          {rows.map((_, i) => (
            <button
              key={i}
              className={
                'bar ' +
                (i === bar ? 'on ' : '') +
                (range && i >= range[0] && i <= range[1] ? 'chosen' : '')
              }
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button
          className="bar"
          id="add"
          disabled={count >= 64}
          onClick={() => add(false)}
        >
          {count >= 64 ? 'Maks. 64' : '＋ Birama'}
        </button>
      </div>
      <div id="tools">
        <select
          id="copyMode"
          value={mode}
          aria-label="Cakupan salin dan tempel"
          onChange={(e) => {
            setMode(e.target.value)
            setClip(null)
          }}
        >
          <option value="all">Semua trek</option>
          <option value="track">Trek aktif</option>
        </select>
        <button id="copy" onClick={copy}>
          Salin
        </button>
        <button id="paste" disabled={!allowed} onClick={paste}>
          Tempel
        </button>
        <button id="duplicate" disabled={count >= 64} onClick={() => add(true)}>
          Duplikat birama
        </button>
        <button id="deleteBar" disabled={count === 1} onClick={remove}>
          Hapus birama
        </button>
        <button
          id="ghost"
          disabled={!bar}
          aria-pressed={!!bar && onion}
          onClick={() => setOnion(!onion)}
        >
          {bar
            ? 'Bayangan birama ' + bar + ' · ' + (onion ? 'aktif' : 'nonaktif')
            : 'Bayangan mulai birama 2'}
        </button>
      </div>
      {clip && (
        <div id="hint" role="status">
          Disalin dari birama {clip.number} ·{' '}
          {clip.source === null ? 'semua trek' : trackName(clip.source)}
          {!allowed &&
            (clip.source === 3
              ? ' · Pilih Drum untuk menempel'
              : ' · Pilih trek bernada untuk menempel')}
        </div>
      )}
    </>
  )
}
export function Tracks({ editor }) {
  const { song, track, edit, setClip, solo, select, player } = editor
  function add() {
    edit(appendMelody, { track: song.notes.length })
    setClip(null)
  }
  function remove() {
    if (!confirm('Hapus ' + trackName(track) + ' dari semua birama?')) return
    edit(
      (s) => {
        s.notes.splice(track, 1)
        s.vol.splice(track, 1)
        s.melodies.splice(track - 4, 1)
      },
      { track: 0 },
    )
    setClip(null)
  }
  function change(key, value) {
    if (key === 'scale') setClip(null)
    const next = edit((s) => tone(s, track, key, value))
    player.preview(next, track, 1)
  }
  return (
    <>
      <div className="tabs" id="tabs">
        {song.notes.map((_, i) => (
          <button
            key={i}
            style={{ '--c': trackColor(i) }}
            className={i === track ? 'on' : ''}
            onClick={() => select(i, solo)}
          >
            <Icon path={waves[i] || waves[0]} />
            {trackName(i)}
          </button>
        ))}
        <button
          id="solo"
          aria-pressed={solo}
          onClick={() => select(track, !solo)}
        >
          Solo
        </button>
      </div>
      <div id="tracks">
        <button id="more" onClick={add}>
          ＋ Trek melodi
        </button>
        {track >= 4 && (
          <button id="remove" onClick={remove}>
            Hapus {trackName(track)}
          </button>
        )}
      </div>
      {(track === 0 || track >= 4) && (
        <div id="tones">
          {Object.entries(controls).map(([key, [label, choices]]) => (
            <label key={key}>
              {label}
              <select
                id={key}
                value={
                  key === 'scale' ? song.scale : instrument(song, track)[key]
                }
                onChange={(e) => change(key, +e.target.value)}
              >
                {choices.map((v, i) => (
                  <option value={i} key={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
    </>
  )
}
export function Grid({ editor, onion, compact }) {
  const { song, track, bar, half, solo, go, edit, player } = editor
  const labels =
    track === 3
      ? ['Kick', 'Snare', 'Hat', 'Open']
      : scales[song.scale].map((_, i) => {
          const n = midi(song, track, i + 1)
          return (
            ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][
              n % 12
            ] +
            (Math.floor(n / 12) - 1)
          )
        })
  const steps = Array.from(
    { length: compact ? 8 : 16 },
    (_, i) => i + (compact ? half * 8 : 0),
  )
  const current = (i) => (player.position === bar * 16 + i ? ' now' : '')
  const melodic = track === 0 || track >= 4
  const [vol, setVol] = useState(0),
    [fx, setFx] = useState(0)
  const brush = (r) => pack(r, vol, melodic ? fx : 0)
  function note(i, r) {
    const old = song.notes[track][bar][i]
    // tap empty/other pitch: place; tap same note with other settings: repaint; else erase
    const value = old === brush(r) ? 0 : brush(r)
    const next = edit((s) => {
      s.notes[track][bar][i] = value
    })
    if (value) player.preview(next, track, value)
  }
  return (
    <>
      <div className="row" id="monitor">
        <span id="mode">
          {solo ? 'Solo · ' + trackName(track) : 'Semua trek'}
        </span>
        <div id="steps">
          {['1–8', '9–16'].map((v, i) => (
            <button
              className={i === half ? 'on' : ''}
              key={v}
              onClick={() => go(bar, i)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="row" id="brush">
        <label>
          Volume nada
          <select value={vol} onChange={(e) => setVol(+e.target.value)}>
            {noteVolumes.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {melodic && (
          <label>
            Efek nada
            <select value={fx} onChange={(e) => setFx(+e.target.value)}>
              {noteEffects.map((v, i) => (
                <option key={v} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="scroll">
        <div id="grid">
          <div />
          {steps.map((i) => (
            <div key={i} data-x={i} className={current(i)}>
              {i + 1}
            </div>
          ))}
          {labels
            .map((label, index) => {
              const r = index + 1
              return [
                <div key={label}>{label}</div>,
                ...steps.map((i) => {
                  const cell = song.notes[track][bar][i]
                  const active = pitch(cell) === r
                  const previous =
                    onion &&
                    bar > 0 &&
                    pitch(song.notes[track][bar - 1][i]) === r
                  const style = active
                    ? previous
                      ? 'on shared'
                      : 'on'
                    : previous
                      ? 'ghost'
                      : ''
                  return (
                    <button
                      key={label + i}
                      aria-label={
                        label +
                        ' langkah ' +
                        (i + 1) +
                        (active && volumeOf(cell)
                          ? ', ' + noteVolumes[volumeOf(cell)]
                          : '') +
                        (active && effectOf(cell)
                          ? ', ' + noteEffects[effectOf(cell)]
                          : '') +
                        (previous ? ', ada di birama sebelumnya' : '')
                      }
                      data-fx={
                        active && effectOf(cell)
                          ? '~VDEAS'[effectOf(cell) - 1]
                          : undefined
                      }
                      aria-pressed={active}
                      data-x={i}
                      className={
                        ((i >> 2) % 2 ? 'alt ' : '') +
                        style +
                        (active ? ['', ' soft', ' loud'][volumeOf(cell)] : '') +
                        current(i)
                      }
                      onClick={() => note(i, r)}
                    />
                  )
                }),
              ]
            })
            .reverse()}
        </div>
      </div>
    </>
  )
}
