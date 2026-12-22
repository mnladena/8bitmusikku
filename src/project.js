export const controls = {
  voice: [
    'Suara melodi',
    ['Square 50%', 'Pulse 25%', 'Pulse 12,5%', 'Triangle', 'Sawtooth'],
  ],
  oct: ['Oktaf', ['Rendah', 'Normal', 'Tinggi']],
  gate: ['Durasi nada', ['Pendek', 'Normal', 'Panjang']],
  fx: ['Efek', ['Tanpa efek', 'Vibrato', 'Pitch drop', 'Echo', 'Arpeggio']],
  arp: [
    'Akor arpeggio',
    [
      'Otomatis',
      'Mayor',
      'Minor',
      'Sus4',
      'Mayor 7',
      'Minor 7',
      'Power',
      'Oktaf',
    ],
  ],
  scale: [
    'Tangga nada lagu',
    ['C mayor', 'A minor', 'C pentatonik', 'A minor harmonik', 'C kromatik'],
  ],
}
// Note cell = pitch | volume << 5 | effect << 7 (plain pitch numbers stay valid).
export const noteVolumes = ['Normal', 'Pelan', 'Keras'],
  noteEffects = [
    'Ikut trek',
    'Tanpa efek',
    'Vibrato',
    'Pitch drop',
    'Echo',
    'Arpeggio',
    'Slide',
  ]
export const pitch = (v) => v & 31,
  volumeOf = (v) => (v >> 5) & 3,
  effectOf = (v) => v >> 7,
  pack = (r, vol = 0, fx = 0) => (r ? r | (vol << 5) | (fx << 7) : 0)
// Semitone steps per arpeggio choice; null = major or minor from the song scale.
export const arpChords = [
  null,
  [0, 4, 7],
  [0, 3, 7],
  [0, 5, 7],
  [0, 4, 7, 11],
  [0, 3, 7, 10],
  [0, 7, 12],
  [0, 12],
]
export const drumNames = [
  'Kick',
  'Snare',
  'Hat',
  'Open',
  'Tom rendah',
  'Tom tinggi',
  'Crash',
  'Clap',
]
export const themes = [
  ['Pixel Sunrise', 120, 0, [0, 4, 5, 3], 0x5515, 0],
  ['Gua Kristal', 95, 1, [0, 2, 5, 4], 0x4145, 2],
  ['Bos Terakhir', 165, 1, [0, 5, 3, 4], 0x5757, 1],
  ['Senja Desa', 80, 0, [3, 4, 2, 0], 0x1441, 3],
  ['Hutan Ajaib', 112, 2, [0, 2, 3, 1], 0x4925, 1],
  ['Kastel Gelap', 88, 3, [0, 5, 3, 4], 0x1149, 2],
  ['Galaksi Neon', 138, 1, [0, 6, 5, 2], 0x5959, 4],
  ['Lautan Biru', 102, 0, [0, 3, 1, 4], 0x2549, 3],
  ['Balapan Turbo', 180, 3, [0, 2, 5, 4], 0x7775, 4],
  ['Kemenangan', 150, 0, [0, 4, 3, 0], 0x1757, 0],
  ['Game Over', 68, 1, [5, 3, 4, 0], 0x1115, 3],
  ['Negeri Salju', 90, 2, [0, 3, 2, 0], 0x4511, 2],
]
export const names = themes.map((t) => t[0])
export const scales = [
  [0, 2, 4, 5, 7, 9, 11, 12],
  [0, 2, 3, 5, 7, 8, 10, 12],
  [0, 2, 4, 7, 9, 12],
  [0, 2, 3, 5, 7, 8, 11, 12],
  Array.from({ length: 13 }, (_, i) => i),
]
export function defaults(t) {
  return { voice: 0, oct: 1, gate: 1, fx: 0, arp: 0, scale: themes[t][2] }
}
export function midi(song, a, r) {
  return (
    ([1, 3].includes(song.scale) ? 57 : 60) -
    12 * (a >= 4 ? 0 : a) +
    scales[song.scale][r - 1] +
    (a === 0 || a >= 4 ? 12 * (instrument(song, a).oct - 1) : 0)
  )
}
export const parts = ['Melodi', 'Harmoni', 'Bas', 'Drum'],
  colors = ['#65f5c4', '#bc98ff', '#ffb766', '#ff82ab'],
  waves = [
    'M2 18V6H9V18H16V6H22',
    'M2 17V7H6V17H16V7H20V17H22',
    'M1 18L7 5L16 18L22 5',
    'M2 12H5L7 4L10 20L13 8L16 16L19 6L21 12H23',
  ]
export const trackName = (i) => (i < 4 ? parts[i] : 'Melodi ' + (i - 2))
export const trackColor = (i) =>
  i < 4 ? colors[i] : ['#79caff', '#ffc58f', '#d9ec79', '#ffa5ff'][(i - 4) % 4]
export function instrument(song, a) {
  return a >= 4 ? song.melodies[a - 4] : song
}
export function appendMelody(project) {
  project.melodies ??= []
  project.melodies.push({ voice: 1, oct: 1, gate: 1, fx: 0, arp: 0 })
  project.notes.push(project.notes[0].map(() => Array(16).fill(0)))
  project.vol.push(50)
}
export function generate(t = 0, length = 4, random = false) {
  const [, bpm, scale, roots, mask, voice] = themes[t]
  const degrees = scales[scale].length - 1
  const motif = Array.from({ length: 8 }, (_, i) =>
    random ? Math.floor(Math.random() * 4) : [0, 1, 2, 3, 2, 1, 2, 1][i],
  )
  const song = {
    ...defaults(t),
    voice,
    t,
    bpm,
    vol: [72, 38, 72, 60],
    notes: [],
  }
  for (let a = 0; a < 4; a++)
    song.notes.push(
      Array.from({ length }, (_, b) => {
        const root = roots[b % 4],
          fast = bpm >= 150
        const chord = degrees === 5 ? [0, 1, 3, 5] : [0, 2, 4, 7]
        return Array.from({ length: 16 }, (_, i) => {
          if (a === 3)
            return i % 8 === 0
              ? 1
              : i % 8 === 4
                ? 2
                : i % 2 === 0 || fast
                  ? 3
                  : 0
          if (a === 2) return i % (fast ? 2 : 4) === 0 ? root + 1 : 0
          if (a === 1)
            return i % 2
              ? ((root + chord[[0, 1, 2, 1][(i >> 1) % 4]]) % degrees) + 1
              : 0
          if (!(mask & (1 << i))) return 0
          const n = root + chord[motif[((i >> 1) + (i % 2) + (b % 2) * 2) % 8]]
          return 1 + (n === degrees ? n : n % degrees)
        })
      }),
    )
  appendMelody(song)
  return song
}
export function blank() {
  const song = {
    ...defaults(0),
    t: 0,
    custom: true,
    bpm: 120,
    vol: [72, 38, 72, 60],
    notes: Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => Array(16).fill(0)),
    ),
  }
  appendMelody(song)
  return song
}
export function tone(song, track, key, value) {
  if (key === 'scale') {
    const old = scales[song.scale],
      next = scales[value]
    const map = old.map(
      (x) =>
        1 +
        next.reduce(
          (best, y, i) =>
            Math.abs(y - x) < Math.abs(next[best] - x) ? i : best,
          0,
        ),
    )
    for (const part of song.notes.filter((_, i) => i !== 3))
      for (const row of part)
        for (let i = 0; i < 16; i++)
          if (row[i]) row[i] = (row[i] & ~31) | map[pitch(row[i]) - 1]
  }
  if (key === 'scale') song.scale = value
  else instrument(song, track)[key] = value
}
export function parseProject(text) {
  let p = JSON.parse(text),
    valid = (v, m) => Number.isInteger(v) && v >= 0 && v <= m,
    list = (a, n, f) => Array.isArray(a) && a.length == n && a.every(f)
  if (!valid(p.t, themes.length - 1)) throw Error()
  for (const [key, value] of Object.entries(defaults(p.t))) {
    if (p[key] === undefined) p[key] = value
    if (!valid(p[key], controls[key][1].length - 1)) throw Error()
  }
  const tracks = p.notes.length
  if (tracks < 4) throw Error()
  const legacy = tracks === 4 && p.melodies === undefined
  if (p.melodies === undefined) p.melodies = tracks === 5 ? [p.second] : []
  delete p.second
  for (const m of p.melodies) if (m && m.arp === undefined) m.arp = 0
  if (
    !list(p.melodies, tracks - 4, (m) =>
      ['voice', 'oct', 'gate', 'fx', 'arp'].every((key) =>
        valid(m[key], controls[key][1].length - 1),
      ),
    )
  )
    throw Error()
  if (
    !valid(p.bpm, 220) ||
    p.bpm < 50 ||
    !list(p.vol, tracks, (v) => valid(v, 100)) ||
    !valid(p.notes[0].length, 64) ||
    !p.notes[0].length ||
    !list(p.notes, tracks, (a, i) =>
      list(a, p.notes[0].length, (b) =>
        list(
          b,
          16,
          (v) =>
            Number.isInteger(v) &&
            valid(
              pitch(v),
              i == 3 ? drumNames.length : scales[p.scale].length,
            ) &&
            (pitch(v) || !v) &&
            volumeOf(v) < noteVolumes.length &&
            effectOf(v) < (i > 0 && i < 4 ? 1 : noteEffects.length),
        ),
      ),
    )
  )
    throw Error()
  if (legacy) appendMelody(p)
  return p
}
