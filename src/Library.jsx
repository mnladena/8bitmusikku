import { useRef, useState } from 'react'
import { blank } from './project.js'

export function Library({ library, song, action }) {
  const { active, items } = library
  const [mode, setMode] = useState('new')
  const [name, setName] = useState('')
  const dialog = useRef(null)
  const current = items[active].title
  function ask(kind) {
    setMode(kind)
    setName(
      kind === 'rename'
        ? current
        : kind === 'copy'
          ? current.slice(0, 52) + ' Salinan'
          : '',
    )
    dialog.current.showModal()
  }
  const duplicate = items.some(
    (item, i) =>
      (mode !== 'rename' || i !== active) &&
      item.title.toLowerCase() === name.trim().toLowerCase(),
  )
  const labels = {
    new: 'Buat baru',
    copy: 'Simpan sebagai',
    rename: 'Ganti nama',
  }
  function submit(e) {
    e.preventDefault()
    if (!name.trim() || duplicate) return
    if (action(mode, mode === 'new' ? blank() : song, name.trim()))
      dialog.current.close()
  }
  return (
    <div className="library">
      <label htmlFor="songs">Lagu saya ({items.length})</label>
      <select
        id="songs"
        value={active}
        onChange={(e) => action('switch', null, null, +e.target.value)}
      >
        {items.map(({ title }, i) => (
          <option key={i} value={i}>
            {title}
          </option>
        ))}
      </select>
      {Object.entries(labels).map(([kind, label]) => (
        <button
          key={kind}
          id={kind === 'copy' ? 'copySong' : kind}
          onClick={() => ask(kind)}
        >
          {label}
        </button>
      ))}
      {items.length > 1 && (
        <button
          id="deleteSong"
          onClick={() => {
            if (
              confirm(
                'Hapus “' +
                  current +
                  '” dari perangkat ini? Tindakan ini tidak bisa diurungkan.',
              )
            )
              action('delete')
          }}
        >
          Hapus lagu
        </button>
      )}
      <dialog ref={dialog} aria-labelledby="dialogTitle">
        <form onSubmit={submit}>
          <h2 id="dialogTitle">{labels[mode]}</h2>
          <label htmlFor="songName">Nama lagu</label>
          <input
            id="songName"
            maxLength={60}
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Lagu Baru"
            required
          />
          {duplicate && (
            <div role="alert">Nama ini sudah dipakai. Pilih nama lain.</div>
          )}
          <div className="row">
            <button type="button" onClick={() => dialog.current.close()}>
              Batal
            </button>
            <button className="primary" disabled={duplicate || !name.trim()}>
              Simpan
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
