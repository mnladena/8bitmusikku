import { useEffect, useRef, useState } from 'react'
import { render } from './audio.js'

export function usePlayer(song, range, only, onStep) {
  const player = useRef({ offset: 0 })
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [position, setPosition] = useState(-1)
  const p = player.current
  function source(data) {
    const ctx = (p.ctx ??= new AudioContext())
    ctx.resume()
    const src = ctx.createBufferSource()
    src.buffer = ctx.createBuffer(1, data.length, 44100)
    src.buffer.copyToChannel(data, 0)
    src.connect(ctx.destination)
    return src
  }
  function preview(project, track, r) {
    source(render(project, [track, r])).start()
  }
  function stop(pause = false) {
    if (p.src) {
      if (pause)
        p.offset = (p.ctx.currentTime - p.start) % p.src.buffer.duration
      p.src.onended = null
      p.src.stop()
      p.src = null
    }
    if (!pause) {
      p.offset = 0
      setElapsed(0)
    }
    setPlaying(false)
    setPosition(-1)
  }
  function play(bounds = range, solo = only) {
    const [from, to] = bounds
    const src = source(render(song, null, from, to - from + 1, solo))
    p.src = src
    p.from = from
    p.length = to - from + 1
    src.loop = loop
    src.onended = () => {
      if (p.src === src) stop()
    }
    p.start = p.ctx.currentTime - p.offset
    p.follow = true
    src.start(0, p.offset)
    setPlaying(true)
  }
  function toggle() {
    if (p.src) stop(true)
    else play()
  }
  function switchSolo(id) {
    if (p.src) {
      stop(true)
      play(range, id)
    }
  }
  function switchRange(next) {
    const active = !!p.src
    stop()
    if (active) play(next)
  }
  useEffect(() => {
    if (!playing) return
    let last = -1
    const timer = setInterval(() => {
      if (!p.src) return
      const duration = p.src.buffer.duration
      const time = (p.ctx.currentTime - p.start) % duration
      const step = p.from * 16 + Math.floor((time / duration) * p.length * 16)
      if (last === step) return
      last = step
      setElapsed(Math.floor(time))
      setPosition(step)
      if (p.follow) onStep(step)
    }, 30)
    return () => clearInterval(timer)
  }, [playing, onStep])
  useEffect(() => {
    const handle = (e) => {
      if (
        e.code === 'Space' &&
        !['INPUT', 'SELECT'].includes(e.target.tagName)
      ) {
        e.preventDefault()
        if (!e.repeat) toggle()
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  useEffect(
    () => () => {
      p.ctx?.close()
    },
    [],
  )
  return {
    playing,
    position,
    loop,
    toggle,
    stop,
    preview,
    switchRange,
    switchSolo,
    unfollow: () => {
      p.follow = false
    },
    toggleLoop: () => {
      if (p.src) p.src.loop = !loop
      setLoop(!loop)
    },
    time: [Math.floor(elapsed / 60), elapsed % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':'),
  }
}
