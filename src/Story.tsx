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
  let signal = 'I left the first piece in my last shift. Look where I worked.'
  let speaker = 'MARA'
  if (game.level === 1 && game.discoveredClues.includes('archive')) {
    signal = 'It wiped my shift. Look closely. I left a trail under the damage.'
  }
  if (game.level === 2) {
    signal = game.discoveredClues.includes('bookmark')
      ? 'That’s my note. I used to leave it for myself after long shifts.'
      : 'My badge stopped working first. I made a copy before it cut the rest.'
  }
  if (game.level === 3) {
    signal = 'You’ve got my name back. Use it to get out. Don’t wait for me.'
    if (game.discoveredClues.includes('protocol')) {
      speaker = 'ZERO'
      signal = 'Wait. When you leave, I won’t have anyone left to protect.'
    }
  }
  return <p className={`field-transmission ${speaker === 'ZERO' ? 'field-zero' : 'field-mara'}`}><b>{speaker}</b><span>{signal}</span></p>
}
