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
import { restoreDraft, saveDraft } from './draft.js'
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
  saved: '✓ Draf tersimpan di perangkat ini.',
  restored: '✓ Draf terakhir dipulihkan dari perangkat ini.',
  unavailable:
    'Draf lokal tidak bisa dibuka. Gunakan Buka untuk memuat cadangan JSON.',
  failed: 'Draf belum tersimpan. Tekan Simpan untuk mengunduh cadangan JSON.',
}
function App() {
  const [draft] = useState(restoreDraft)
  const [state, setState] = useState(() => initial(draft.song))
  const [status, setStatus] = useState(draft.status)
  const previous = useRef(draft.song)
  useLayoutEffect(() => {
    // Never overwrite a stored draft merely by opening the editor.
    if (previous.current === state.song) return
    previous.current = state.song
    setStatus(saveDraft(state.song))
  }, [state.song])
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
      <Header song={song} load={load}>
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
                ↶ Urungkan
              </button>
              <button onClick={() => edit((s) => s.notes[track][bar].fill(0))}>
                Kosongkan trek di birama ini
              </button>
            </div>
          </article>
          <footer>
            Klik kotak untuk memasang atau menghapus nada • Spasi untuk putar
            atau jeda
            <br />
            <br />
            MP3 menggunakan LAME melalui lamejs 1.2.1 ·{' '}
            <a
              style={{ color: 'inherit' }}
              href="https://lame.sourceforge.net/"
              target="_blank"
              rel="noopener"
            >
              LAME
            </a>{' '}
            ·{' '}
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
