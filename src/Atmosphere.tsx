import { useEffect, useRef } from 'react'
import type { Game } from './game/reducer'

/**
 * Presentation-only atmosphere layer: animated ZERO oculus, film grain canvas,
 * scanlines and progressive corruption. Pointer-events none, aria-hidden.
 * Purely visual: never blocks input, validation or navigation.
 */
export function Atmosphere({ game, stage, won }: { game: Game; stage: string; won?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pressureRef = useRef(0)
  const energy = game.status !== 'playing' ? 30 : game.warning ? 100 : game.level === 3 ? 80 : game.level === 2 ? 62 : 42
  const pressure = game.status === 'playing' ? Math.min(1, Math.max(0, 1 - (game.deadline! - game.now) / 300000)) : 0

  useEffect(() => { pressureRef.current = pressure }, [pressure])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = 0
    let tick = 0
    function resize() {
      el!.width = Math.ceil(window.innerWidth / 2)
      el!.height = Math.ceil(window.innerHeight / 2)
    }
    resize()
    window.addEventListener('resize', resize)
    function draw(now: number) {
      raf = window.requestAnimationFrame(draw)
      if (now - last < (reduce ? 900 : 90)) return
      last = now
      tick += 1
      const w = el!.width, h = el!.height
      const image = ctx!.createImageData(w, h)
      const data = image.data
      const pressure = pressureRef.current
      const strength = 10 + pressure * 26
      for (let i = 0; i < data.length; i += 4) {
        const n = (Math.random() - 0.5) * 2 * strength
        data[i] = 210 + n
        data[i + 1] = 225 + n
        data[i + 2] = 205 + n
        data[i + 3] = Math.random() * 26
      }
      ctx!.putImageData(image, 0, 0)
      // occasional horizontal signal tear when pressure is high
      if (!reduce && pressure > 0.4 && tick % 7 === 0) {
        const y = Math.random() * h
        ctx!.fillStyle = `rgba(170, 60, 40, ${0.04 + pressure * 0.1})`
        ctx!.fillRect(0, y, w, 1 + Math.random() * 3)
      }
    }
    raf = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  if (won) return null
  return (
    <div className={`atmosphere ${stage}`} aria-hidden="true" data-energy={energy}>
      <div className="atmo-zero"><img src={`${import.meta.env.BASE_URL}assets/zero.webp`} alt="" width="1086" height="1448" decoding="async" /></div>
      <canvas ref={canvas} className="grain" />
      <div className="scanlines" />
      {pressure > 0.5 && <div className="tear-lines" style={{ opacity: (pressure - 0.5) * 1.6 }} />}
    </div>
  )
}

/** Small ZERO presence for the chrome: an SVG oculus that reacts to state. */
export function ZeroGlyph({ warning }: { warning: number | null }) {
  return (
    <svg className="zero-glyph" viewBox="0 0 36 36" aria-hidden="true">
      <path d="M4 4h28v28H4z" fill={warning ? '#852e25' : '#22292d'} stroke="#c7a583" strokeWidth="2" />
      <path d="M9 11h9l-9 14h9m3 0 6-14" fill="none" stroke="#f2d2af" strokeWidth="2" />
    </svg>
  )
}
