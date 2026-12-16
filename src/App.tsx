import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Bookmark, Cookie, Download, Globe2, History, House, Lightbulb,
  LockKeyhole, MoreVertical, NotebookText, RotateCcw, Volume2, VolumeX, WifiOff, X,
} from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { useSound } from './audio'
import { BookmarksPage, CookiesPage, DownloadsPage, Footnote, HistoryPage, Home, JournalPage } from './BrowserPages'
import { levels } from './game/puzzles'
import { GAME_DURATION, clockText, initialGame, panels, reduceGame, remainingTime, type Game, type GameAction, type Panel } from './game/reducer'

const menuItems = [
  { panel: 'history', icon: History, note: 'Browsing records' },
  { panel: 'cookies', icon: Cookie, note: 'Stored site data' },
  { panel: 'bookmarks', icon: Bookmark, note: 'Saved pages' },
  { panel: 'downloads', icon: Download, note: 'Retained files' },
  { panel: 'journal', icon: NotebookText, note: 'Recovered clues' },
] as const

type WorkspaceProps = {
  game: Game
  send: (action: GameAction) => void
  muted: boolean
  toggleMute: () => void
}

function SessionSidebar({ game, send }: Pick<WorkspaceProps, 'game' | 'send'>) {
  const [hintOpen, setHintOpen] = useState(false)
  const current = levels[game.level]
  const showHint = hintOpen && game.revealedHints.includes(game.level)

  return (
    <aside className="session-sidebar" aria-label="Session tools">
      <div className="sidebar-label"><span>SESSION RECOVERY</span><span>0{game.level} / 03</span></div>
      <section className="objective">
        <div className="step-track" aria-label={`Stage ${game.level} of 3`}>
          {([1, 2, 3] as const).map(step => <span key={step} className={step === game.level ? 'current' : step < game.level ? 'done' : ''} aria-current={step === game.level ? 'step' : undefined}>0{step}{step > game.level && <LockKeyhole size={10} />}</span>)}
        </div>
        <h2>{current.title}</h2>
        <p>{current.objective}</p>
      </section>
      <section className="inventory" aria-label="Fragment inventory">
        <h2 className="eyebrow">FRAGMENT INVENTORY</h2>
        <div className="fragment"><span aria-hidden="true">A</span><div><b>Reading order</b>{game.fragmentA ? <code>{game.fragmentA}</code> : <small>Unrecovered</small>}</div>{!game.fragmentA && <LockKeyhole size={13} />}</div>
        <div className="fragment"><span aria-hidden="true">B</span><div><b>Identity</b>{game.fragmentB ? <code>{game.fragmentB}</code> : <small>Unrecovered</small>}</div>{!game.fragmentB && <LockKeyhole size={13} />}</div>
      </section>
      <div className="sidebar-actions">
        <button className="text-action" onClick={() => send({ type: 'open', panel: 'journal' })}><NotebookText size={16} /> Evidence journal <small>{game.discoveredClues.length}</small></button>
        <button className="text-action" aria-expanded={showHint} aria-controls="hint-content" onClick={() => {
          send({ type: 'hint' })
          setHintOpen(!showHint)
        }}><Lightbulb size={16} /> {showHint ? 'Hide hint' : game.revealedHints.includes(game.level) ? 'Show hint' : 'Request a hint'}</button>
        <p className="hint-content" id="hint-content" hidden={!showHint}>{showHint && current.hint}</p>
      </div>
    </aside>
  )
}

function Workspace({ game, send, muted, toggleMute }: WorkspaceProps) {
  const idle = game.status === 'idle'
  const [addressEdit, setAddressEdit] = useState<{ panel: Panel; value: string } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuRegion = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLElement>(null)
  const addressField = useRef<HTMLInputElement>(null)
  const oldPage = useRef(game.activePanel)
  const oldIdle = useRef(idle)
  const remaining = remainingTime(game)
  const stage = idle ? 'trust' : game.warning ? 'emergency' : game.level > 1 ? 'resistance' : 'suspicion'

  useLayoutEffect(() => {
    if (game.activePanel !== oldPage.current || idle !== oldIdle.current) {
      content.current?.focus({ preventScroll: true })
      content.current?.scrollIntoView({ block: 'nearest' })
    }
    oldPage.current = game.activePanel
    oldIdle.current = idle
  }, [game.activePanel, idle])

  useEffect(() => {
    if (!menuOpen) return
    menuRegion.current?.querySelector<HTMLButtonElement>('.browser-menu button')?.focus()
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !menuRegion.current?.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [menuOpen])

  function navigate(action: GameAction) {
    setAddressEdit(null)
    send(action)
  }

  return (
    <div className={`desktop ${stage}`}>
      <div className="desktop-heading">
        <div className="game-mark"><span aria-hidden="true">◫</span> TAB<span className="slash">//</span>ZERO</div>
        <div className="desktop-label">THE LAST CONNECTION</div>
      </div>
      <div className="browser" onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          menuButton.current?.focus()
        }
      }}>
        <div className="chrome">
          <div className="tabstrip">
            <div className="window-mark" aria-hidden="true">Ø</div>
            <div className="active-tab">
              <Globe2 size={15} aria-hidden="true" />
              <span>{panels[game.activePanel].label}</span>
              <button className={`icon-button close-tab ${game.cue?.name === 'close' ? 'reopened' : ''}`} aria-label="Close tab" onClick={() => { setMenuOpen(false); send({ type: 'close' }) }}><X size={15} /></button>
            </div>
            <div className="chrome-right">
              <span className="clock-state">{idle ? 'AWAITING START' : 'SYNCHRONIZATION'}</span>
              <span className="clock mono" role="timer" aria-label={idle ? 'Five minutes available' : 'Time remaining'}>{clockText(remaining)}</span>
              <button className="icon-button mute-toggle" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={toggleMute}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
            </div>
          </div>
          <div className="toolbar">
            <nav className="navigation" aria-label="Browser navigation">
              <button className="icon-button" aria-label="Back" disabled={!game.trail.length} onClick={() => navigate({ type: 'back' })}><ArrowLeft size={18} /></button>
              <button className="icon-button" aria-label="Refresh" onClick={() => navigate({ type: 'refresh' })}><RotateCcw size={16} /></button>
              <button className="icon-button home-button" aria-label="Home" disabled={game.activePanel === 'home'} onClick={() => navigate({ type: 'open', panel: 'home' })}><House size={17} /></button>
            </nav>
            <form className="address" onSubmit={event => {
              event.preventDefault()
              if (!idle) send({ type: 'address', value: addressField.current?.value ?? '' })
            }}>
              <LockKeyhole size={14} aria-hidden="true" />
              <input ref={addressField} aria-label="Browser address" value={addressEdit?.panel === game.activePanel ? addressEdit.value : panels[game.activePanel].address}
                onChange={event => setAddressEdit({ panel: game.activePanel, value: event.target.value })}
                autoComplete="off" autoCapitalize="none" spellCheck={false} readOnly={idle}
                onFocus={event => event.currentTarget.select()} />
              {!idle && <button className="go" type="submit" aria-label="Go"><span>Go</span><ArrowRight size={15} /></button>}
            </form>
            <div className="menu-region" ref={menuRegion} onBlur={event => {
              if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
            }}>
              <button className={`icon-button menu-trigger ${menuOpen ? 'selected' : ''}`} aria-label="Browser menu" aria-expanded={menuOpen} aria-controls="browser-menu" ref={menuButton} onClick={() => setMenuOpen(open => !open)}><MoreVertical size={21} /></button>
              <nav id="browser-menu" className="browser-menu" hidden={!menuOpen} aria-label="Browser tools">
                <div className="menu-title">ZERO BROWSER</div>
                {idle && <p>Browser data is available during an active session. Select Start to begin.</p>}
                {!idle && menuItems.map(({ panel, icon: Icon, note }) => {
                  const locked = panels[panel].level > game.level
                  return <button className="menu-item" key={panel} aria-current={game.activePanel === panel ? 'page' : undefined}
                    aria-disabled={locked} onClick={() => {
                      if (!locked) {
                        setMenuOpen(false)
                        menuButton.current?.focus()
                        navigate({ type: 'open', panel })
                      }
                    }}><Icon size={18} /><span><b>{panels[panel].label}</b><small>{locked ? `Unlocks in stage 0${panels[panel].level}` : note}</small></span>{locked && <LockKeyhole size={13} />}</button>
                })}
              </nav>
            </div>
          </div>
          <div className="zero-bar" role="status">
            <span className="zero-badge"><i /> ZERO</span>
            <span className="zero-dialogue">{game.dialogue}</span>
            <span className="policy-label">{idle ? 'ONLINE' : game.warning ? 'SYNC IMMINENT' : 'MONITORING'}</span>
          </div>
          {!idle && <>
            <div className="sync-line" aria-hidden="true"><span style={{ width: `${100 * (1 - remaining / GAME_DURATION)}%` }} /></div>
            <nav className="mobile-tools" aria-label="Mobile session tools">
              <button className="text-action" onClick={() => navigate({ type: 'open', panel: 'journal' })}><NotebookText size={15} /> Evidence journal</button>
              <div className="mobile-fragments">
                <code><b>A</b> {game.fragmentA ?? '—'}</code>
                <code><b>B</b> {game.fragmentB ?? '—'}</code>
              </div>
            </nav>
          </>}
        </div>

        <div className={`browser-body ${idle ? '' : 'has-sidebar'}`}>
          <main ref={content} tabIndex={-1} className="browser-page">
            {game.feedback && <div className={`feedback ${game.feedback.tone}`} role={game.feedback.tone === 'error' ? 'alert' : 'status'}>{game.feedback.text}</div>}
            <div hidden={game.activePanel !== 'home'}><Home game={game} send={send} /></div>
            {!idle && <div hidden={game.activePanel !== 'history'}><HistoryPage game={game} send={send} /></div>}
            {game.level >= 2 && <>
              <div hidden={game.activePanel !== 'cookies'}><CookiesPage game={game} send={send} /></div>
              <div hidden={game.activePanel !== 'bookmarks'}><BookmarksPage game={game} send={send} /></div>
            </>}
            {game.level === 3 && <div hidden={game.activePanel !== 'downloads'}><DownloadsPage game={game} send={send} /></div>}
            {!idle && game.activePanel === 'journal' && <JournalPage game={game} />}
          </main>
          {!idle && <SessionSidebar key={game.level} game={game} send={navigate} />}
        </div>
        <Footnote idle={idle} />
      </div>
      <footer className="desktop-footer"><span>BULCATHON 2026</span><span>2042 · THE LAST ACTIVE SESSION</span></footer>
    </div>
  )
}

function Ending({ game, restart, muted, toggleMute }: {
  game: Game; restart: () => void; muted: boolean; toggleMute: () => void
}) {
  const won = game.status === 'won'
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const stats = [
    ['Time used', clockText(game.endedAt! - game.startedAt!)],
    ['Levels completed', won ? '3 / 3' : `${game.level - 1} / 3`],
    ['Clues discovered', String(game.discoveredClues.length)],
    ['Hints requested', String(game.revealedHints.length)],
    ['Incorrect attempts', String(game.wrongAttempts)],
  ]

  return (
    <main className={`ending ${won ? 'offline' : 'permanent'}`}>
      <button className="icon-button ending-mute" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={toggleMute}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
      <motion.section className="ending-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <div className="eyebrow ending-signal">{won ? <WifiOff size={17} /> : <LockKeyhole size={17} />} {won ? 'CONNECTION TERMINATED' : 'SYNCHRONIZATION COMPLETE'}</div>
        <h1 ref={heading} tabIndex={-1}>{won ? 'OFFLINE' : 'CONNECTED'}</h1>
        <p className="ending-line">{won ? 'For the first time, silence feels like freedom.' : 'Your connection is now permanent.'}</p>
        <p className="ending-dialogue">ZERO&nbsp; / &nbsp;{game.dialogue}</p>
        {!won && <div className="ending-clock" role="timer" aria-label="Time remaining">00:00</div>}
        <dl className="ending-stats">{stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <button className="primary" onClick={restart}><RotateCcw size={16} /> Restart</button>
      </motion.section>
    </main>
  )
}

export default function App() {
  const [game, dispatch] = useReducer(reduceGame, undefined, initialGame)
  const sound = useSound(game)

  function send(action: GameAction) {
    if (action.type === 'start' || action.type === 'close' || action.type === 'refresh') sound.activate()
    dispatch({ ...action, now: Date.now() })
  }

  useEffect(() => {
    if (game.status !== 'playing') return
    function tick() { dispatch({ type: 'tick', now: Date.now() }) }
    const interval = window.setInterval(tick, 180)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('focus', tick)
    }
  }, [game.status])

  function restart() {
    sound.resetAudio()
    send({ type: 'restart' })
    window.scrollTo(0, 0)
  }

  return (
    <MotionConfig reducedMotion="user">
      {game.status === 'won' || game.status === 'lost'
        ? <Ending game={game} restart={restart} muted={sound.muted} toggleMute={sound.toggleMute} />
        : <Workspace game={game} send={send} muted={sound.muted} toggleMute={sound.toggleMute} />}
    </MotionConfig>
  )
}
