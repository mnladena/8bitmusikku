import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  blank,
  appendMelody,
  tone,
  parseProject,
  themes,
  scales,
} from './src/project.js'
const reload = (p) => parseProject(JSON.stringify(p))
test('all themes and extra tracks survive a project round trip', () => {
  for (const i of themes.keys()) {
    const p = generate(i, 8)
    appendMelody(p)
    tone(p, 5, 'voice', 4)
    p.notes[5][7][15] = 3
    assert.deepEqual(reload(p), p)
  }
})
test('legacy four and five track files', () => {
  const p = blank()
  p.second = p.melodies[0]
  delete p.melodies
  assert.deepEqual(reload(p), blank())
  delete p.second
  p.notes.pop()
  p.vol.pop()
  assert.deepEqual(reload(p), blank())
})
test('scale changes keep notes valid and leave drums intact', () => {
  const p = generate()
  const drums = structuredClone(p.notes[3])
  for (const i of scales.keys()) {
    tone(p, 0, 'scale', i)
    assert.deepEqual(reload(p), p)
    assert.deepEqual(p.notes[3], drums)
  }
})
test('invalid project data is rejected', () => {
  const p = blank()
  p.melodies[0].voice = 100
  assert.throws(() => reload(p))
  p.melodies[0].voice = 0
  p.notes[3][0][1] = 7
  assert.throws(() => reload(p))
})
