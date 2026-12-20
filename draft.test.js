import test from 'node:test'
import assert from 'node:assert/strict'
import { restoreDraft, saveDraft } from './src/draft.js'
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
    assert.equal(restoreDraft().status, 'ready')
    const song = blank()
    appendMelody(song)
    song.notes[5][1][7] = 3
    assert.equal(saveDraft(song), 'saved')
    assert.deepEqual(restoreDraft(), { status: 'restored', song })
    storage.setItem = () => {
      throw new Error('Storage full')
    }
    assert.equal(saveDraft(blank()), 'failed')
    assert.deepEqual(restoreDraft().song, song)
    storage.getItem = () => 'invalid JSON'
    assert.equal(restoreDraft().status, 'unavailable')
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
