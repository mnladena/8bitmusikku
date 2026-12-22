import {
  instrument,
  midi,
  pitch,
  volumeOf,
  effectOf,
  arpChords,
} from './project.js'
import encoder from './encoder.txt'
const rate = 44100
function lead(p, voice) {
  switch (voice) {
    case 1:
      return p < 0.25 ? 1.5 : -0.5
    case 2:
      return p < 0.125 ? 1.75 : -0.25
    case 3:
      return 4 * Math.abs(p - 0.5) - 1
    case 4:
      return 2 * p - 1
    default:
      return p < 0.5 ? 1 : -1
  }
}
export function render(
  song,
  single,
  from = 0,
  length = song.notes[0].length,
  only = -1,
) {
  const settings = instrument(song, single ? single[0] : 0)
  const step = (rate * 15) / song.bpm,
    duration = [0.62, 1.65, 3.5][settings.gate]
  const out = new Float32Array(
    Math.round(
      step *
        (single
          ? single[0] === 0 || single[0] >= 4
            ? duration + 4
            : 1
          : length * 16),
    ),
  )
  for (let a = 0; a < song.notes.length; a++) {
    if (only >= 0 && a !== only) continue
    const synth = instrument(song, a),
      melodic = a === 0 || a >= 4
    for (let i = 0; i < (single ? 1 : length * 16); i++) {
      if (single && single[0] != a) continue
      const cell = single ? single[1] : song.notes[a][from + (i >> 4)][i % 16]
      if (!cell) continue
      const r = pitch(cell),
        fx = effectOf(cell) ? effectOf(cell) - 1 : synth.fx,
        gain = [1, 0.45, 1.45][volumeOf(cell)]
      const hz = a === 3 ? 0 : 440 * 2 ** ((midi(song, a, r) - 69) / 12)
      let span = melodic
        ? [0.62, 1.65, 3.5][synth.gate]
        : a === 3
          ? [1, 1, 1, 1, 1.5, 1.5, 6, 1][r - 1]
          : [0, 1, 3.5][a]
      if (melodic && !single && synth.gate === 2) {
        for (let k = i + 1; k < i + span && k < length * 16; k++)
          if (song.notes[a][from + (k >> 4)][k % 16]) span = k - i
      }
      const startSample = Math.round(i * step)
      let len = Math.floor(Math.min(step * span, out.length - startSample)),
        s = 42,
        phase = 0,
        start = hz
      if (fx === 5 && !single) {
        // slide in from the previous note on this track (up to one bar back)
        for (let k = i - 1; k >= Math.max(0, i - 16); k--) {
          const prev = song.notes[a][from + (k >> 4)][k % 16]
          if (prev) {
            start = 440 * 2 ** ((midi(song, a, pitch(prev)) - 69) / 12)
            break
          }
        }
      }
      const glide = (step * Math.min(1, span)) / rate
      const arp = (
        (melodic && arpChords[synth.arp]) || [
          0,
          [1, 3].includes(song.scale) ? 3 : 4,
          7,
        ]
      ).map((x) => 2 ** (x / 12))
      for (let j = 0; j < len; j++) {
        let t = j / rate,
          p = (t * hz) % 1,
          u = j / len,
          noise = (s = (s * 16807) % 2147483647) / 1073741824 - 1
        if (melodic) {
          let freq = hz
          if (fx === 1) freq *= 1 + 0.012 * Math.sin(40 * t)
          if (fx === 2) freq *= 1 - 0.19 * Math.exp(-40 * t)
          if (fx === 4) freq *= arp[Math.floor(t * 30) % arp.length]
          if (fx === 5 && t < glide) freq = start * (hz / start) ** (t / glide)
          p = phase % 1
          phase += freq / rate
        }
        let v = melodic
          ? lead(p, synth.voice)
          : a == 1
            ? p < 0.25
              ? 1.5
              : -0.5
            : a == 2
              ? 4 * Math.abs(p - 0.5) - 1
              : r == 1
                ? Math.sin(6.283 * (53 * t + 3 * (1 - Math.exp(-55 * t))))
                : r == 5 || r == 6
                  ? Math.sin(
                      6.283 *
                        ((r == 5 ? 95 : 150) * t + 4 * (1 - Math.exp(-30 * t))),
                    )
                  : r == 8
                    ? t < 0.03 && t % 0.01 > 0.005
                      ? 0
                      : noise
                    : noise * (r == 2 ? 1 : r == 7 ? 0.5 : 0.55)
        const sample =
          ((v *
            Math.min(1, j / 65, (len - 1 - j) / 100) *
            Math.exp(-u * (a == 3 ? [0, 4, 5, 12, 3, 5, 5, 3, 7][r] : 1)) *
            song.vol[a] *
            gain) /
            100) *
          (melodic ? 0.23 : [0, 0.16, 0.39, 0.47][a])
        const pos = startSample + j
        out[pos] += sample
        if (melodic && fx === 3) {
          for (let k = 1; k <= 2; k++) {
            const dest = pos + Math.round(2 * k * step)
            if (dest < out.length) out[dest] += sample * (k === 1 ? 0.36 : 0.14)
          }
        }
      }
    }
  }
  return out
}
export function wav(song) {
  let a = render(song),
    b = new ArrayBuffer(44 + a.length * 2),
    v = new DataView(b)
  function str(i, s) {
    for (let j = 0; j < s.length; j++) v.setUint8(i + j, s.charCodeAt(j))
  }
  str(0, 'RIFF')
  str(8, 'WAVEfmt ')
  str(36, 'data')
  for (let [i, n] of [
    [4, b.byteLength - 8],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, b.byteLength - 44],
  ])
    v.setUint32(i, n, true)
  for (let [i, n] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    v.setUint16(i, n, true)
  a.forEach((x, i) =>
    v.setInt16(44 + 2 * i, 32767 * Math.max(-1, Math.min(1, x)), true),
  )
  return b
}
export function download(blob, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export async function exportMp3(song, name) {
  let worker, url
  try {
    url = URL.createObjectURL(new Blob([encoder], { type: 'text/javascript' }))
    worker = new Worker(url)
    const pcm = Int16Array.from(
      render(song),
      (v) => 32767 * Math.max(-1, Math.min(1, v)),
    )
    const blob = await new Promise((resolve, reject) => {
      worker.onmessage = (e) => resolve(e.data)
      worker.onerror = reject
      worker.postMessage(pcm, [pcm.buffer])
    })
    download(blob, name)
  } catch (e) {
    console.error(e)
    alert('Ekspor MP3 gagal. Coba lagi atau gunakan WAV.')
  } finally {
    worker?.terminate()
    if (url) URL.revokeObjectURL(url)
  }
}
