import test from 'node:test'
import assert from 'node:assert/strict'
import { restoreLibrary, persistLibrary, entry } from './src/draft.js'
import { blank, appendMelody } from './src/project.js'

test('draft survives reopening and failed writes preserve the last save', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const store = new Map()
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storage,
  })
  try {
    assert.equal(restoreLibrary().status, 'ready')
    const song = blank()
    appendMelody(song)
    song.notes[5][1][7] = 3
    storage.setItem('8bitmusikku:draft:v1', JSON.stringify(song))
    const first = restoreLibrary()
    assert.deepEqual(first.items[0].song, song)
    const next = {
      items: [entry(song, 'Lagu satu'), entry(blank(), 'Lagu dua')],
      active: 1,
    }
    const saved = persistLibrary(next, first.raw)
    assert.equal(saved.status, 'saved')
    assert.equal(persistLibrary(next, first.raw).status, 'conflict')
    assert.deepEqual(restoreLibrary().items, next.items)
    assert.equal(restoreLibrary().active, 1)
    storage.setItem = () => {
      throw Error('Storage full')
    }
    assert.equal(
      persistLibrary({ ...next, active: 0 }, saved.raw).status,
      'failed',
    )
    assert.equal(restoreLibrary().active, 1)
    storage.getItem = () => 'invalid JSON'
    assert.equal(restoreLibrary().status, 'unavailable')
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
