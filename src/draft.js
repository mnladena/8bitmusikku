import { generate, parseProject, names } from './project.js'
const key = '8bitmusikku:library:v1'
const legacy = '8bitmusikku:draft:v1'
export function titleFor(song) {
  return (
    (typeof song.title === 'string' && song.title.trim().slice(0, 60)) ||
    (song.custom === true ? 'Lagu Baru' : names[song.t])
  )
}
export function entry(song, title = titleFor(song)) {
  return { title, song }
}
export function restoreLibrary() {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) {
      const { items, active } = JSON.parse(raw)
      if (!Array.isArray(items) || !Number.isInteger(active) || !items[active])
        throw Error()
      for (const item of items) {
        if (typeof item.title !== 'string' || !item.title.trim()) throw Error()
        item.song = parseProject(JSON.stringify(item.song))
      }
      return { items, active, raw, status: 'restored' }
    }
    const old = localStorage.getItem(legacy)
    const song = old === null ? generate() : parseProject(old)
    return {
      items: [entry(song)],
      active: 0,
      raw,
      status: old === null ? 'ready' : 'restored',
    }
  } catch {
    return {
      items: [entry(generate())],
      active: 0,
      raw: undefined,
      status: 'unavailable',
    }
  }
}
export function persistLibrary(library, previous) {
  try {
    if (previous === undefined) return { status: 'unavailable', raw: previous }
    if (localStorage.getItem(key) !== previous)
      return { status: 'conflict', raw: previous }
    const raw = JSON.stringify(library)
    localStorage.setItem(key, raw)
    return { status: 'saved', raw }
  } catch {
    return { status: 'failed', raw: previous }
  }
}
