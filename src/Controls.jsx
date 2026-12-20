import { useState, useRef, useEffect } from 'react'
import { names, parseProject, blank, generate } from './project.js'
import { wav, download, exportMp3 } from './audio.js'
import { paint } from './sky.js'
export function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24">
      <path d={path} />
    </svg>
  )
}
export function Header({ song, load, children }) {
  const file = useRef(null),
    canvas = useRef(null)
  const [busy, setBusy] = useState(false)
  const title = song.custom === true ? 'Lagu Baru' : names[song.t]
  useEffect(() => paint(canvas.current), [])
  async function open(e) {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      load(parseProject(await f.text()))
    } catch {
      alert('Pilih file proyek JSON dari 8bitmusikku.')
    }
  }
  function save(audio) {
    download(
      new Blob([audio ? wav(song) : JSON.stringify(song)], {
        type: audio ? 'audio/wav' : 'application/json',
      }),
      title + (audio ? '.wav' : '.json'),
    )
  }
  async function mp3() {
    setBusy(true)
    try {
      await exportMp3(song, title + '.mp3')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <header>
        <svg id="logo" viewBox="0 0 16 16">
          <path d="M1 6H3V11H1ZM4 3H6V14H4ZM7 5H9V12H7ZM10 1H12V15H10ZM13 6H15V10H13Z" />
        </svg>
        <strong>
          8bit<span>musikku</span>
        </strong>
        <button
          onClick={() =>
            confirm(
              'Mulai lagu kosong? Pastikan lagu saat ini sudah disimpan.',
            ) && load(blank())
          }
        >
          <Icon path="M12 4V20M4 12H20" />
          Buat baru
        </button>
        <button onClick={() => file.current.click()}>
          <Icon path="M3 6V4H9L11 6H21V10H3V6M3 10V20H19L22 10Z" />
          Buka
        </button>
        <input
          hidden
          ref={file}
          type="file"
          id="file"
          accept=".json"
          onChange={open}
        />
        <button onClick={() => save(false)}>
          <Icon path="M3 3H17L21 7V21H3ZM7 3V10H16V3M8 21V15H16V21" />
          Simpan
        </button>
        <button className="primary" onClick={() => save(true)}>
          <Icon path="M12 3V15M7 10L12 15L17 10M4 16V21H20V16" />
          Ekspor WAV
        </button>
        <button id="mp3" disabled={busy} onClick={mp3}>
          {busy ? 'Memproses…' : 'Ekspor MP3'}
        </button>
      </header>
      <main>
        <section>
          <canvas ref={canvas} width="400" height="68" />
          <small>
            <span>♫ STUDIO MUSIK 8-BIT</span>
          </small>
          <h1 id="title">{title}</h1>
          <div className="row">
            <select
              aria-label="Tema lagu"
              id="theme"
              value={song.t}
              onChange={(e) =>
                load(generate(+e.target.value, song.notes[0].length))
              }
            >
              {names.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
            <button
              onClick={() => load(generate(song.t, song.notes[0].length, true))}
            >
              <Icon path="M4 4H20V20H4ZM8 8H9V9H8ZM15 15H16V16H15ZM12 12H12.5" />
              Acak lagu
            </button>
          </div>
        </section>
        {children}
      </main>
    </>
  )
}
function Install() {
  const [prompt, setPrompt] = useState(null)
  useEffect(() => {
    const ready = (e) => {
      e.preventDefault()
      setPrompt(e)
    }
    const installed = () => setPrompt(null)
    window.addEventListener('beforeinstallprompt', ready)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', ready)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])
  return (
    prompt && (
      <button
        id="install"
        onClick={() => {
          prompt.prompt()
          setPrompt(null)
        }}
      >
        Pasang aplikasi
      </button>
    )
  )
}
export function Transport({
  player: p,
  bpm,
  tempo,
  range,
  setRange,
  count,
  bar,
}) {
  const options = Array.from({ length: count }, (_, i) => (
    <option key={i} value={i}>
      {i + 1}
    </option>
  ))
  return (
    <>
      <div className="row" id="transport">
        <button className="primary" id="play" onClick={p.toggle}>
          {p.playing ? 'Ⅱ Jeda' : '▶ Putar'}
        </button>
        <button aria-label="Berhenti" onClick={() => p.stop()}>
          <Icon path="M6 6H18V18H6Z" />
        </button>
        <button id="loop" className={p.loop ? 'on' : ''} onClick={p.toggleLoop}>
          <Icon path="M3 11V6H20L16 2M21 13V18H4L8 22" />
          Loop
        </button>
        <div className="counter" id="time">
          {p.time}
        </div>
        <div className="space" />
        <div className="tempo">
          <button onClick={() => tempo(bpm - 5)}>−</button>
          <input
            key={bpm}
            aria-label="Tempo"
            id="bpm"
            type="number"
            min="50"
            max="220"
            defaultValue={bpm}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.target.blur()
            }}
            onBlur={(e) => {
              const n = Math.min(220, Math.max(50, Math.round(+e.target.value)))
              e.target.value = n
              if (n !== bpm) tempo(n)
            }}
          />
          <small>BPM</small>
          <button onClick={() => tempo(bpm + 5)}>+</button>
        </div>
      </div>
      <div className="row" id="listen">
        <label htmlFor="scope">Dengarkan</label>
        <select
          id="scope"
          value={range ? 'range' : 'all'}
          onChange={(e) =>
            setRange(e.target.value === 'all' ? null : [bar, bar])
          }
        >
          <option value="all">Seluruh lagu</option>
          <option value="range">Rentang birama</option>
        </select>
        {range && (
          <div className="row" id="limits">
            <label htmlFor="first">Dari</label>
            <select
              id="first"
              value={range[0]}
              onChange={(e) =>
                setRange([+e.target.value, Math.max(+e.target.value, range[1])])
              }
            >
              {options}
            </select>
            <label htmlFor="last">sampai</label>
            <select
              id="last"
              value={range[1]}
              onChange={(e) =>
                setRange([Math.min(+e.target.value, range[0]), +e.target.value])
              }
            >
              {options}
            </select>
          </div>
        )}
        <Install />
      </div>
    </>
  )
}
