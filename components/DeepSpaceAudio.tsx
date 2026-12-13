'use client'

import { useEffect, useRef, useState } from 'react'

// Four slowly overlapping chords, with a different bell phrase every orbit.
function startScore() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.085
  master.connect(ctx.destination)
  const echo = ctx.createDelay(2)
  echo.delayTime.value = 0.86
  const feedback = ctx.createGain()
  feedback.gain.value = 0.36
  echo.connect(feedback).connect(echo)
  feedback.connect(master)
  const tone = (
    note: number,
    at: number,
    length: number,
    volume: number,
    attack: number,
    cents = 0,
  ) => {
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12)
    osc.detune.value = cents
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(volume, at + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, at + length)
    osc.connect(env).connect(master)
    env.connect(echo)
    osc.start(at)
    osc.stop(at + length)
  }
  const chords = [
    [38, 45, 52, 53, 60],
    [34, 41, 50, 57, 60],
    [41, 48, 55, 57, 64],
    [36, 43, 50, 55, 62],
  ]
  const melody = [
    74, 81, 76, 72, 77, 69, 72, 79, 81, 76, 84, 79, 74, 72, 67, 69,
  ]
  let index = 0
  let next = ctx.currentTime + 0.05
  function schedule() {
    if (next > ctx.currentTime + 1) return
    next = Math.max(next, ctx.currentTime + 0.02)
    chords[index % 4].forEach((n, i) => {
      tone(n, next, 16, 0.56 - i * 0.07, 3.6)
      tone(n, next, 15, 0.26, 4.2, 4)
    })
    for (let i = 0; i < 3; i++) {
      const n = melody[(index * 3 + i) % melody.length]
      const at = next + [0, 3.5, 6.25][i]
      tone(n, at, 7, 0.32, 0.095)
      tone(n + 12, at, 3, 0.085, 0.12)
    }
    next += 9
    index++
  }
  schedule()
  const timer = window.setInterval(schedule, 500)
  return {
    ctx,
    stop() {
      clearInterval(timer)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
      window.setTimeout(() => void ctx.close(), 150)
    },
  }
}

export default function DeepSpaceAudio({ zh }: { zh: boolean }) {
  const score = useRef<ReturnType<typeof startScore> | null>(null)
  const [playing, setPlaying] = useState(false)
  const control = useRef<HTMLButtonElement>(null)
  const [docked, setDocked] = useState(false)
  useEffect(() => {
    const header = control.current?.closest('header')
    if (!header || !playing) return
    const observer = new IntersectionObserver(([entry]) => {
      setDocked(entry.boundingClientRect.bottom < 140)
    }, {rootMargin:'-140px 0px 0px 0px'})
    observer.observe(header)
    return () => observer.disconnect()
  }, [playing])
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    function visibility() {
      const ctx = score.current?.ctx
      if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume())
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      score.current?.stop()
      score.current = null
    }
  }, [])
  async function toggle() {
    if (score.current) {
      score.current.stop()
      score.current = null
      setPlaying(false)
      setDocked(false)
      return
    }
    setFailed(false)
    try {
      const active = startScore()
      score.current = active
      await active.ctx.resume()
      if (score.current === active) setPlaying(true)
    } catch {
      score.current?.stop()
      score.current = null
      setFailed(true)
    }
  }
  return (
    <button
      type="button"
      ref={control}
      className={docked && playing ? 'horizon-audio is-docked' : 'horizon-audio'}
      onClick={toggle}
      aria-pressed={playing}
    >
      <span aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      {failed
        ? zh
          ? '重试音乐'
          : 'Retry audio'
        : playing
          ? zh
            ? '关闭音乐'
            : 'Sound off'
          : zh
            ? '播放氛围音乐'
            : 'Play ambient music'}
    </button>
  )
}
