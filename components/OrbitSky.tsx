'use client'

import { useEffect, useRef } from 'react'

export default function OrbitSky() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const surface = canvas.current
    const host = surface?.parentElement
    if (!surface || !host) return
    let disposed = false
    let cleanup: (() => void) | undefined
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection
    if (connection?.saveData) return
    const load = () => {
      if (motion.matches || cleanup || disposed) return
      import('./orbitScene')
        .then(({ mountSky }) => {
          if (disposed || motion.matches || cleanup) return
          cleanup = mountSky(surface, host)
        })
        .catch(() => {
          surface.hidden = true
        })
    }
    const preference = () => {
      if (motion.matches) {
        cleanup?.()
        cleanup = undefined
        surface.hidden = true
      } else load()
    }
    motion.addEventListener('change', preference)
    load()
    return () => {
      disposed = true
      motion.removeEventListener('change', preference)
      cleanup?.()
    }
  }, [])
  return <canvas ref={canvas} aria-hidden="true" className="orbit-sky" />
}
