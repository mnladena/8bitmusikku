import { generate, parseProject } from './project.js'

const key = '8bitmusikku:draft:v1'

export function restoreDraft() {
  try {
    const text = localStorage.getItem(key)
    if (text === null) return { song: generate(), status: 'ready' }
    return { song: parseProject(text), status: 'restored' }
  } catch {
    return { song: generate(), status: 'unavailable' }
  }
}

export function saveDraft(song) {
  try {
    localStorage.setItem(key, JSON.stringify(song))
    return 'saved'
  } catch {
    return 'failed'
  }
}
