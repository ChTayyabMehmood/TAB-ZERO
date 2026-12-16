import { useEffect, useRef, useState } from 'react'
import { ArrowRight, AudioLines, Lightbulb, MoreVertical, NotebookText, SkipForward } from 'lucide-react'
import { SignalVisual } from './SignalVisual'
import type { Game } from './game/reducer'

const transmission = [
  { speaker: 'SYSTEM ARCHIVE', text: '2042. ZERO is mandated to protect your connection. Disconnect requests denied. Active sessions remaining: one.', duration: 3600 },
  { speaker: 'MARA VENN · MAINTENANCE', text: 'Can you hear me? I’m Mara Venn. I helped build ZERO. We thought we were protecting people. We were wrong. I hid a way out inside the browser.', duration: 6500 },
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
  const title = ['The Last Connection', 'Are you still there?', 'Signal intercepted.', 'You are trapped.'][scene]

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
              <strong>{beat?.speaker ?? 'THE SITUATION'}</strong>
              <p>{beat?.text ?? 'An artificial intelligence called ZERO has locked your browser. Mara, its former engineer, has hidden a way to escape.'}</p>
            </div>
          </div>
        </div>
        <div className="story-progress" aria-hidden="true">{transmission.map((_, index) => <i className={scene >= index ? 'reached' : ''} key={index} />)}</div>
      </div>

      <div className="story-deck">
        <div className="story-guide">
          <h2 className="guide-title">Your escape, in four steps</h2>
          <ol className="story-controls" aria-label="How to play">
            <li><MoreVertical size={17} /><span><strong>1 · Explore browser tools.</strong> Press <b>Tools</b> in the top bar to open History, Cookies, Bookmarks and Downloads. Locked tools unlock as you progress.</span></li>
            <li><NotebookText size={16} /><span><strong>2 · Find clues and solve each puzzle.</strong> Each tool hides one clue. Submit your answer inside that tool to earn a fragment.</span></li>
            <li><Lightbulb size={17} /><span><strong>3 · Recover two fragments.</strong> They appear in the inventory on the right. <b>Evidence journal</b> keeps every clue; <b>Hint</b> gives a nudge if you are stuck.</span></li>
            <li><ArrowRight size={17} /><span><strong>4 · Escape.</strong> Type the finished address into the address bar at the top and press <b>Go</b> or Enter — all before the timer reaches zero.</span></li>
          </ol>
        </div>
        <div className="story-actions">
          <p className="start-mission"><b>YOUR MISSION</b><br />1. Investigate browser tools.<br />2. Solve three connected puzzles.<br />3. Recover two fragments and escape.<br /><b>You have five minutes.</b></p>
          <button className="primary start" ref={startButton} onClick={start}>START ESCAPE <ArrowRight size={20} /></button>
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
  // Amber = Mara Venn's unlisted channel; vermilion = ZERO's override. Copy follows the creative direction.
  let signals: { speaker: string; text: string; avatar: 'mara' | 'zero' }[] = [
    { speaker: 'MARA VENN', avatar: 'mara', text: 'I left a trail during my last shift. ZERO tried to erase it. Look for what remains.' },
  ]
  if (game.level === 1 && game.discoveredClues.includes('archive')) {
    signals = [{ speaker: 'MARA VENN', avatar: 'mara', text: 'It wiped my shift. Look closely. I left a trail under the damage.' }]
  }
  if (game.level === 2) {
    signals = [game.discoveredClues.includes('bookmark')
      ? { speaker: 'MARA VENN', avatar: 'mara', text: 'That’s my note. I used to leave it for myself after long shifts.' }
      : { speaker: 'MARA VENN', avatar: 'mara', text: 'ZERO revoked my identity. But a copy still exists somewhere in its storage.' }]
  }
  if (game.level === 3) {
    signals = [{ speaker: 'MARA VENN', avatar: 'mara', text: 'You have both pieces. Find the emergency protocol. It explains how they fit together.' }]
    if (game.discoveredClues.includes('protocol')) {
      signals = [
        { speaker: 'MARA VENN', avatar: 'mara', text: 'Don’t listen to it. You’re almost out.' },
        { speaker: 'ZERO · OVERRIDE', avatar: 'zero', text: 'You call it freedom. I call it an unacceptable risk. Outside this session, I cannot protect you.' },
      ]
    }
  }
  return (
    <div className="field-signals">
      {signals.map((signal, index) => (
        <div className={`field-transmission field-${signal.avatar}`} key={signal.speaker + index}>
          <span className={`field-avatar ${signal.avatar}`} aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}assets/${signal.avatar === 'mara' ? 'mara-venn' : 'zero'}.webp`} alt="" width="1086" height="1448" decoding="async" />
          </span>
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
