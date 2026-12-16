import { motion } from 'motion/react'
import type { Game } from './game/reducer'

/** Full-viewport flourish shown when a clue or fragment is recovered. Non-blocking. */
export function DiscoveryFlash({ game }: { game: Game }) {
  const flash = game.cue?.name
  if ((flash !== 'clue' && flash !== 'fragment') || game.status !== 'playing') return null
  const fragment = game.level === 2 ? { id: 'A', code: game.fragmentA } : { id: 'B', code: game.fragmentB }
  const key = game.cue?.serial
  return (
    <motion.div key={key} className={`discovery-flash ${flash === 'fragment' ? 'reward-flash' : 'clue'}`} aria-hidden="true"
      initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: flash === 'fragment' ? 2.4 : 0.55, times: [0, 0.12, 0.8, 1] }}>
      <div className="flash-vignette" />
      {flash === 'fragment' && (
        <div className="chapter-reward">
          <span className="mono">RECOVERY / {game.level === 2 ? 'ARCHIVE RESTORED' : 'OPERATOR VERIFIED'}</span>
          <div><span>FRAGMENT {fragment.id}</span><code>{fragment.code}</code></div>
          <strong>{game.level === 2 ? 'Mara’s route survived.' : 'Mara’s identity is back online.'}</strong>
        </div>
      )}
    </motion.div>
  )
}

/** Humanised ZERO voice bar: waveform + typed dialogue. Uses one polite live region. */
export function ZeroBar({ game, idle }: { game: Game; idle: boolean }) {
  return (
    <div className={`zero-bar ${idle ? 'is-idle' : 'is-live'}`} role="status" aria-live="polite">
      <span className="zero-badge">
        <img className="zero-thumb" src={`${import.meta.env.BASE_URL}assets/zero.webp`} alt="" width="1086" height="1448" decoding="async" />
        <span className="zero-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <b>ZERO</b>
      </span>
      <span className="zero-dialogue" key={game.dialogue}>{game.dialogue}</span>
      <span className="policy-label">{idle ? 'ONLINE · LISTENING' : game.warning ? 'SYNC IMMINENT' : 'MONITORING'}</span>
    </div>
  )
}

/** Progress ring + numeral timer. Replaces the flat box in the chrome. */
export function Clock({ ms, idle, warning, emergency }: { ms: number; idle: boolean; warning: boolean; emergency: boolean }) {
  const seconds = Math.ceil(ms / 1000)
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  const frac = idle ? 1 : Math.max(0, Math.min(1, ms / 300000))
  const r = 15
  const c = 2 * Math.PI * r
  return (
    <div className={`clock-wrap ${emergency ? 'emergency' : warning ? 'warning' : ''}`}>
      <svg className="clock-ring" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r={r} className="clock-track" />
        <circle cx="18" cy="18" r={r} className="clock-progress" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - frac) }} />
      </svg>
      <span className="clock mono" role="timer" aria-label={idle ? 'Five minutes available' : 'Time remaining'}>
        <span>{mm}</span><i aria-hidden="true">:</i><span>{ss}</span>
      </span>
    </div>
  )
}
