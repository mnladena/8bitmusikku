import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createRoot } from 'react-dom/client'
import { Header, Transport } from './Controls.jsx'
import { Bars, Tracks, Grid } from './Editor.jsx'
import { restoreLibrary, persistLibrary, entry, titleFor } from './draft.js'
import { Library } from './Library.jsx'
import { trackColor } from './project.js'
import { usePlayer } from './usePlayer.js'

const mobile = matchMedia('(max-width:800px)')
function subscribe(fn) {
  mobile.addEventListener('change', fn)
  return () => mobile.removeEventListener('change', fn)
}
const initial = (song) => ({ song, bar: 0, track: 0, half: 0, range: null })
const messages = {
  ready: 'Perubahan akan disimpan otomatis di perangkat ini.',
  saved: 'âœ“ Lagu tersimpan di perangkat ini.',
  restored: 'âœ“ Lagu terakhir dibuka kembali.',
  unavailable:
    'Pustaka tidak bisa dibuka. Gunakan Ekspor JSON untuk mencadangkan lagu.',
  conflict:
    'Pustaka berubah di tab lain. Ekspor JSON sebelum memuat ulang aplikasi.',
  failed: 'Lagu belum tersimpan. Gunakan Ekspor JSON untuk membuat cadangan.',
}
function App() {
  const [start] = useState(restoreLibrary)
  const [library, setLibrary] = useState(() => ({
    items: start.items,
    active: start.active,
  }))
  const current = library.items[library.active]
  const [state, setState] = useState(() => initial(current.song))
  const [status, setStatus] = useState(start.status)
  const raw = useRef(start.raw)
  function store(next) {
    const result = persistLibrary(next, raw.current)
    setStatus(result.status)
    if (result.status !== 'saved') return false
    raw.current = result.raw
    setLibrary(next)
    return true
  }
  useLayoutEffect(() => {
    if (state.song === current.song) return
    const items = library.items.slice()
    items[library.active] = entry(state.song, current.title)
    store({ ...library, items })
  }, [state.song, library])
  const [history, setHistory] = useState([])
  const [solo, setSolo] = useState(false)
  const [clip, setClip] = useState(null)
  const [onion, setOnion] = useState(true)
  const compact = useSyncExternalStore(subscribe, () => mobile.matches)
  const { song, track, bar, range } = state
  const all = [0, song.notes[0].length - 1]
  const follow = useCallback((step) => {
    const bar = step >> 4,
      half = (step >> 3) % 2
    setState((s) =>
      s.bar === bar && s.half === half ? s : { ...s, bar, half },
    )
  }, [])
  const player = usePlayer(song, range || all, solo ? track : -1, follow)
  function commit(next) {
    player.stop()
    setHistory((h) => [...h.slice(-59), state])
    setState(next)
  }
  function edit(change, patch = {}) {
    const next = structuredClone(song)
    change(next)
    commit({ ...state, ...patch, song: next })
    return next
  }
  function load(project) {
    commit(initial(project))
    setSolo(false)
    setClip(null)
  }
  function manage(mode, project, title, index) {
    if (song !== current.song && mode !== 'rename' && mode !== 'delete') {
      alert('Perubahan belum tersimpan. Ekspor JSON sebelum berpindah lagu.')
      return false
    }
    const items = library.items.slice()
    let active = library.active
    if (mode === 'switch') active = index
    else if (mode === 'delete') {
      items.splice(active, 1)
      active = Math.min(active, items.length - 1)
    } else if (mode === 'rename') {
      items[active] = entry(song, title)
    } else {
      const base = title || titleFor(project)
      let name = base
      for (
        let n = 2;
        items.some((i) => i.title.toLowerCase() === name.toLowerCase());
        n++
      )
        name = base.slice(0, 52) + ' (' + n + ')'
      active = items.push(entry(project, name)) - 1
    }
    if (!store({ items, active })) {
      alert(
        'Pustaka tidak bisa disimpan. Ekspor JSON untuk mencadangkan lagu saat ini.',
      )
      return false
    }
    if (mode !== 'rename') {
      player.stop()
      setState(initial(items[active].song))
      setHistory([])
      setSolo(false)
      setClip(null)
    }
    return true
  }
  function undo() {
    player.stop()
    setState(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
    setClip(null)
  }
  function go(bar, half = 0) {
    player.unfollow()
    setState({ ...state, bar, half })
  }
  function select(track, only) {
    if (solo || only) player.switchSolo(only ? track : -1)
    setState({ ...state, track })
    setSolo(only)
  }
  function setRange(range) {
    player.switchRange(range || all)
    setState({ ...state, range, bar: range ? range[0] : bar, half: 0 })
  }
  const editor = { ...state, edit, go, select, player, clip, setClip, solo }
  const volume = song.vol[track]
  function level(value) {
    player.stop()
    const vol = song.vol.slice()
    vol[track] = value
    setState({ ...state, song: { ...song, vol } })
  }
  return (
    <>
      <Header
        song={song}
        title={current.title}
        load={load}
        importSong={(project) => manage('import', project)}
      >
        <Library library={library} song={song} action={manage} />
        <div style={{ '--accent': trackColor(track) }}>
          <div id="autosave" role="status" data-status={status}>
            {messages[status]}
          </div>
          <Transport
            player={player}
            bpm={song.bpm}
            tempo={(value) =>
              edit((s) => {
                s.bpm = Math.min(220, Math.max(50, value))
              })
            }
            range={range}
            setRange={setRange}
            bar={bar}
            count={all[1] + 1}
          />
          <article>
            <Bars editor={editor} onion={onion} setOnion={setOnion} />
            <Tracks editor={editor} />
            <Grid editor={editor} onion={onion} compact={compact} />
            <div className="row bottom">
              <button id="mute" onClick={() => level(volume ? 0 : 75)}>
                {volume ? 'Bisukan' : 'Aktifkan'}
              </button>
              <input
                aria-label="Volume"
                type="range"
                id="volume"
                value={volume}
                onChange={(e) => level(+e.target.value)}
              />
              <b id="percent">{volume}%</b>
              <div className="space" />
              <button id="back" disabled={!history.length} onClick={undo}>
                â†¶ Urungkan
              </button>
              <button onClick={() => edit((s) => s.notes[track][bar].fill(0))}>
                Kosongkan trek di birama ini
              </button>
            </div>
          </article>
          <footer>
            Klik kotak untuk memasang atau menghapus nada â€¢ Spasi untuk putar
            atau jeda
            <br />
            <br />
            MP3 menggunakan LAME melalui lamejs 1.2.1 Â·{' '}
            <a
              style={{ color: 'inherit' }}
              href="https://lame.sourceforge.net/"
              target="_blank"
              rel="noopener"
            >
              LAME
            </a>{' '}
            Â·{' '}
            <a
              style={{ color: 'inherit' }}
              href="https://www.npmjs.com/package/lamejs/v/1.2.1"
              target="_blank"
              rel="noopener"
            >
              Sumber LGPL
            </a>
          </footer>
        </div>
      </Header>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
if (location.protocol !== 'file:' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(console.error)
