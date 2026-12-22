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
  p.notes[3][0][1] = 9
  assert.throws(() => reload(p))
})
test('per-note volume and effects round trip and survive scale change', async () => {
  const { pack, pitch } = await import('./src/project.js')
  const p = blank()
  p.notes[0][0][0] = pack(3, 2, 6)
  p.notes[4][0][2] = pack(5, 1, 3)
  p.notes[3][0][4] = pack(1, 2)
  assert.deepEqual(reload(p), p)
  tone(p, 0, 'scale', 2)
  assert.equal(p.notes[0][0][0] >> 5, 2 | (6 << 2))
  assert.ok(pitch(p.notes[0][0][0]) > 0)
  const bad = blank()
  bad.notes[1][0][0] = pack(1, 0, 2)
  assert.throws(() => reload(bad))
})
test('custom arpeggio and extra drums round trip; old melodies get default chord', () => {
  const p = blank()
  tone(p, 0, 'arp', 4)
  tone(p, 4, 'arp', 7)
  p.notes[3][0][0] = 8
  p.notes[3][0][1] = 7
  assert.deepEqual(reload(p), p)
  delete p.melodies[0].arp
  delete p.arp
  const q = reload(p)
  assert.equal(q.arp, 0)
  assert.equal(q.melodies[0].arp, 0)
  p.notes[3][0][0] = 9
  assert.throws(() => reload(p))
})
