import { useEffect, useRef, useState } from 'react'
import { ArrowRight, AudioLines, Lightbulb, MoreVertical, NotebookText, SkipForward } from 'lucide-react'
import { SignalVisual } from './SignalVisual'
import type { Game } from './game/reducer'

const transmission = [
  { speaker: 'SYSTEM ARCHIVE', text: '2042. ZERO is mandated to protect your connection. Disconnect requests denied. Active sessions remaining: one.', duration: 3600 },
  { speaker: 'MARA VENN · MAINTENANCE', text: 'Mara here. I wrote its shutdown routine. I hid the pieces where I used to work. Try to leave, and you’ll have five minutes before it seals your session.', duration: 6500 },
  { speaker: 'ZERO · CHANNEL SEIZED', text: 'Unauthorized transmission detected. I’ve disconnected the speaker for your protection. Please stay online.', duration: 4000 },
] as const

export function StoryIntro({ start, listen, playCue }: {
  start: () => void
  listen: () => void
  playCue: (phase: number) => void
}) {
  const [scene, setScene] = useState(0)
  const [audible, setAudible] = useState(false)
  const [replay, setReplay] = useState(0)
  const startButton = useRef<HTMLButtonElement>(null)
  const beat = transmission[scene]
  const title = ['The Last Connection', 'Are you still there?', 'Signal intercepted.', 'Leave while you can.'][scene]

  useEffect(() => {
    if (!beat) return
    if (audible) playCue(scene)
    const timeout = window.setTimeout(() => setScene(current => current + 1), beat.duration)
    return () => window.clearTimeout(timeout)
  }, [beat, audible, playCue, replay, scene])

  function skip() {
    setAudible(false)
    setScene(transmission.length)
    startButton.current?.focus({ preventScroll: true })
  }

  return (
    <article className={`story-intro signal-${scene}`} onKeyDown={event => {
      if (event.key === 'Escape' && beat) skip()
    }}>
      <div className="story-stage">
        <div className="story-timecode mono"><span><i /> {['ARCHIVE / LAST SESSION', 'RX / MAINTENANCE BAND', 'TX / SAFETY OVERRIDE', 'LOCAL / TRANSMISSION ENDED'][scene]}</span><span>2042 / 23:59</span></div>
        <div className="signal-layout" key={scene}>
          <SignalVisual scene={scene} />
          <div className="story-shot">
            <h1>{title}</h1>
            <div className="story-subtitle" role="status">
              <strong>{beat?.speaker ?? 'EXIT PROTOCOL'}</strong>
              <p>{beat?.text ?? 'Find Mara’s two fragments, reconstruct the escape address, and submit it before you’re locked online.'}</p>
            </div>
          </div>
        </div>
        <div className="story-progress" aria-hidden="true">{transmission.map((_, index) => <i className={scene >= index ? 'reached' : ''} key={index} />)}</div>
      </div>

      <div className="story-deck">
        <ul aria-label="How to play" className="story-controls">
          <li><MoreVertical size={17} /><span><strong>Tools</strong> opens the fictional browser’s pages. Follow Mara’s trail.</span></li>
          <li><NotebookText size={16} /><span><strong>Evidence</strong> keeps clues. Solving a puzzle adds a fragment to your inventory.</span></li>
          <li><Lightbulb size={17} /><span><strong>Hint</strong> offers a nudge. Submit your exit address in the in-game address bar.</span></li>
        </ul>
        <div className="story-actions">
          <button className="primary start" ref={startButton} onClick={start}>Start <span>·</span> Attempt to disconnect <ArrowRight size={17} /></button>
          <p>Five minutes. The clock starts here.</p>
          <div className="story-secondary">
            {beat && <button className="text-action" onClick={skip}><SkipForward size={14} /> Skip transmission</button>}
            <button className="text-action" onClick={() => {
              listen()
              setReplay(count => count + 1)
              setAudible(true)
              setScene(0)
            }}><AudioLines size={15} /> Replay with sound</button>
          </div>
          <details className="story-transcript">
            <summary>Read transmission</summary>
            <dl>{transmission.map(line => <div key={line.speaker}><dt>{line.speaker}</dt><dd>{line.text}</dd></div>)}</dl>
          </details>
        </div>
      </div>
    </article>
  )
}

export function FieldTransmission({ game }: { game: Game }) {
  // Speaker mapping follows the channel states; the amber operator line is framed as Mara
  // even where the intake note refers to the developer's earlier recordings.
  let signals: { speaker: string; text: string; avatar: 'mara' | 'zero' }[] = [
    { speaker: 'MARA VENN', avatar: 'mara', text: 'I left the first piece in my last shift. Look where I worked.' },
  ]
  if (game.level === 1 && game.discoveredClues.includes('archive')) {
    signals = [{ speaker: 'MARA VENN', avatar: 'mara', text: 'It wiped my shift. Look closely. I left a trail under the damage.' }]
  }
  if (game.level === 2) {
    signals = [game.discoveredClues.includes('bookmark')
      ? { speaker: 'MARA VENN', avatar: 'mara', text: 'That’s my note. I used to leave it for myself after long shifts.' }
      : { speaker: 'MARA VENN', avatar: 'mara', text: 'My badge stopped working first. I made a copy before it cut the rest.' }]
  }
  if (game.level === 3) {
    signals = [{ speaker: 'MARA VENN', avatar: 'mara', text: 'You’ve got my name back. Use it to get out. Don’t wait for me.' }]
    if (game.discoveredClues.includes('protocol')) {
      signals = [
        { speaker: 'MARA VENN', avatar: 'mara', text: 'You’ve got my name back. Use it to get out. Don’t wait for me.' },
        { speaker: 'ZERO · OVERRIDE', avatar: 'zero', text: 'Wait. When you leave, I won’t have anyone left to protect.' },
      ]
    }
  }
  return (
    <div className="field-signals">
      {signals.map((signal, index) => (
        <div className={`field-transmission field-${signal.avatar}`} key={signal.speaker + index}>
          <span className={`field-avatar ${signal.avatar}`} aria-hidden="true">{signal.avatar === 'mara' ? <MaraPortrait /> : <ZeroMark />}</span>
          <p><b>{signal.speaker}</b><span>{signal.text}</span></p>
        </div>
      ))}
    </div>
  )
}

function MaraPortrait() {
  return (
    <svg viewBox="0 0 32 32" focusable="false">
      <rect width="32" height="32" rx="4" fill="#2a2017" />
      <circle cx="16" cy="13" r="5.2" fill="#e7b982" />
      <path d="M10 12c0-4 2.6-6.4 6-6.4s6 2.4 6 6.4c-1.6-.8-2.8-1-3.6-1-.8-1.2-2.2-1.4-3.4-.4-1 .8-2.4 1-5 1.4Z" fill="#8a5a2d" />
      <path d="M6 32c.6-6 4.4-9.2 10-9.2S25.4 26 26 32Z" fill="#c98f4d" />
      <path d="M12 19.5 16 22l4-2.5" stroke="#2a2017" strokeWidth="1.2" fill="none" />
      <path d="M23 5h6v5h-6z" fill="#f0c082" />
      <text x="26" y="9.4" textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#2a2017">MV</text>
    </svg>
  )
}

function ZeroMark() {
  return (
    <svg viewBox="0 0 32 32" focusable="false">
      <rect width="32" height="32" rx="4" fill="#3a1512" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#ff9a86" strokeWidth="2.2" strokeDasharray="4 2.4" />
      <circle cx="16" cy="16" r="3.4" fill="#ff9a86" />
      <path d="M5 27 27 5" stroke="#ff9a86" strokeWidth="1.6" />
    </svg>
  )
}
