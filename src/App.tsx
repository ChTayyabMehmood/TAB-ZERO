import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Bookmark, Cookie, Download, Globe2, History, House, Lightbulb,
  LockKeyhole, MoreVertical, NotebookText, RotateCcw, Volume2, VolumeX, WifiOff, X,
} from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { useSound } from './audio'
import { FieldTransmission, StoryIntro } from './Story'
import { RetainedSessions } from './SignalVisual'
import { Atmosphere, ZeroGlyph } from './Atmosphere'
import { Clock, DiscoveryFlash, ZeroBar } from './Effects'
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
  listen: () => void
  playCue: (phase: number) => void
}

const hintFollowup = {
  1: 'Look for records that can be recovered, then compare their timestamps.',
  2: 'Find both the scrambled value and the developer’s instructions before submitting a candidate.',
  3: 'The numbers are positions. Use the protocol to decide which character belongs in each slot.',
}

function missionText(game: Game) {
  const found = (clue: Game['discoveredClues'][number]) => game.discoveredClues.includes(clue)
  if (game.level === 1) return found('archive')
    ? 'Reconstruct the browsing trail and submit the sequence to recover Fragment A.'
    : 'Use Tools to look for what remains of the developer’s browsing trail.'
  if (game.level === 2) {
    if (!found('cookie') && !found('bookmark')) return 'Find the stored identity and the developer’s instructions for decoding it.'
    if (!found('bookmark')) return 'You found the stored identity. Look for the developer’s instructions.'
    if (!found('cookie')) return 'You found the decoding rule. Look for the identity it was written for.'
    return 'Apply the recovered rule with the decoder, then submit the candidate for Fragment B.'
  }
  return found('protocol')
    ? 'Use both fragments and the protocol to build an address. Submit it in the browser bar.'
    : 'Look for the emergency protocol that explains how the two fragments fit together.'
}

function Mission({ game }: { game: Game }) {
  return (
    <section className={`mission story-mission chapter-${game.level}`} aria-label="Current mission" aria-live="polite">
      <div className="mission-heading">
        <span className="mission-stage mono"><small>CHAPTER</small><b>0{game.level}</b></span>
        <div>
          <h2>{levels[game.level].title}</h2>
          <p>{missionText(game)}</p>
        </div>
      </div>
      <FieldTransmission game={game} />
    </section>
  )
}

type HintProps = { game: Game; showHint: boolean; toggleHint: () => void }

function HintControl({ game, showHint, toggleHint, mobile = false }: HintProps & { mobile?: boolean }) {
  const id = mobile ? 'mobile-hint-content' : 'hint-content'
  const label = showHint ? 'Hide hint' : game.revealedHints.includes(game.level) ? 'Show hint' : 'Request a hint'
  return (
    <div className="hint-control">
      <button className="text-action" aria-label={mobile && showHint ? `Close hint, ${label}` : label} aria-expanded={showHint} aria-controls={id} onClick={toggleHint}><Lightbulb size={16} /> {mobile ? (showHint ? 'Close' : 'Hint') : label}</button>
      <div className="hint-content" id={id} hidden={!showHint}>
        {showHint && <><p>{levels[game.level].hint}</p><p>{hintFollowup[game.level]}</p></>}
      </div>
    </div>
  )
}

function SessionSidebar({ game, send, showHint, toggleHint }: Pick<WorkspaceProps, 'send'> & HintProps) {
  return (
    <aside className="session-sidebar" aria-label="Session tools">
      <section className="inventory" aria-label="Fragment inventory">
        <h2 className="eyebrow">FRAGMENT INVENTORY</h2>
        <div className={`fragment ${game.fragmentA ? 'recovered' : ''}`}><span aria-hidden="true">A</span><div><b>Reading order</b>{game.fragmentA ? <code>{game.fragmentA}</code> : <small>Unrecovered</small>}</div>{!game.fragmentA && <LockKeyhole size={13} />}</div>
        <div className={`fragment ${game.fragmentB ? 'recovered' : ''}`}><span aria-hidden="true">B</span><div><b>Identity</b>{game.fragmentB ? <code>{game.fragmentB}</code> : <small>Unrecovered</small>}</div>{!game.fragmentB && <LockKeyhole size={13} />}</div>
      </section>
      <div className="sidebar-actions">
        <button className="text-action" onClick={() => send({ type: 'open', panel: 'journal' })}><NotebookText size={16} /> Evidence journal <small>{game.discoveredClues.length}</small></button>
        <HintControl game={game} showHint={showHint} toggleHint={toggleHint} />
      </div>
    </aside>
  )
}

function Workspace({ game, send, muted, toggleMute, listen, playCue }: WorkspaceProps) {
  const idle = game.status === 'idle'
  const [addressEdit, setAddressEdit] = useState<{ panel: Panel; value: string } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hintLevel, setHintLevel] = useState<Game['level'] | null>(null)
  const [inlineErrorPanel, setInlineErrorPanel] = useState<Panel | null>(null)
  const showHint = hintLevel === game.level && game.revealedHints.includes(game.level)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuRegion = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLElement>(null)
  const addressField = useRef<HTMLInputElement>(null)
  const goButton = useRef<HTMLButtonElement>(null)
  const oldPage = useRef(game.activePanel)
  const oldIdle = useRef(idle)
  const oldLevel = useRef(game.level)
  const remaining = remainingTime(game)
  const stage = idle ? 'trust' : game.warning ? 'emergency' : game.level > 1 ? 'resistance' : 'suspicion'

  useLayoutEffect(() => {
    const chapterChanged = game.level !== oldLevel.current
    const pageChanged = game.activePanel !== oldPage.current || idle !== oldIdle.current
    if (content.current && (pageChanged || chapterChanged)) {
      if (pageChanged) content.current.focus({ preventScroll: true })
      content.current.scrollTop = 0
      if (!window.matchMedia('(min-width: 900px) and (min-height: 620px)').matches) {
        if (chapterChanged) window.scrollTo(0, 0)
        else content.current.scrollIntoView({ block: 'start' })
      }
    }
    oldPage.current = game.activePanel
    oldIdle.current = idle
    oldLevel.current = game.level
  }, [game.activePanel, game.level, idle])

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
    setInlineErrorPanel(null)
    send(action)
  }

  function toggleHint() {
    if (showHint) setHintLevel(null)
    else {
      setHintLevel(game.level)
      send({ type: 'hint' })
    }
  }

  function submitPuzzle(action: GameAction) {
    if (action.type === 'history' || action.type === 'identity') setInlineErrorPanel(game.activePanel)
    send(action)
  }

  const inlineError = game.feedback?.tone === 'error' && inlineErrorPanel === game.activePanel ? game.feedback.text : undefined

  return (
    <div className={`desktop ${stage} ${idle ? 'before-start' : `playing stage-${game.level}`}`}>
      <div className="desktop-heading">
        <div className="game-mark"><span aria-hidden="true">◫</span> TAB<span className="slash">//</span>ZERO</div>
        <div className="desktop-label">THE LAST CONNECTION</div>
      </div>
      <div className="browser" onKeyDown={event => {
        if (event.key !== 'Escape') return
        if (menuOpen) {
          setMenuOpen(false)
          menuButton.current?.focus()
        } else if (showHint) {
          setHintLevel(null)
        }
      }}>
        <div className="chrome">
          <div className="tabstrip">
            <div className="window-mark" aria-hidden="true"><img className="tab-zero-art" src={`${import.meta.env.BASE_URL}assets/zero.webp`} alt="" width="1086" height="1448" decoding="async" /></div>
            <div className="active-tab">
              <Globe2 size={15} aria-hidden="true" />
              <span>{panels[game.activePanel].label}</span>
              <button className={`icon-button close-tab ${game.cue?.name === 'close' ? 'reopened' : ''}`} aria-label="Close tab" onClick={() => { setMenuOpen(false); send({ type: 'close' }) }}><X size={15} /></button>
            </div>
            <div className="chrome-right">
              <span className="clock-state">{idle ? 'AWAITING START' : 'TIME LEFT'}</span>
              <Clock ms={remaining} idle={idle} warning={!!game.warning} emergency={game.warning === 10} />
              <button className="icon-button mute-toggle" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={toggleMute}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
            </div>
          </div>
          <div className="toolbar">
            <nav className="navigation" aria-label="Browser navigation">
              <button className="icon-button" aria-label="Back" title="Back one page" disabled={!game.trail.length} onClick={() => navigate({ type: 'back' })}><ArrowLeft size={18} /></button>
              <button className="icon-button" aria-label="Refresh" title="Refresh this page" onClick={() => navigate({ type: 'refresh' })}><RotateCcw size={16} /></button>
              <button className="icon-button home-button" aria-label="Home" title="Open a new tab page" disabled={game.activePanel === 'home'} onClick={() => navigate({ type: 'open', panel: 'home' })}><House size={17} /></button>
            </nav>
            <form className="address" onSubmit={event => {
              event.preventDefault()
              if (!idle) {
                setInlineErrorPanel(null)
                send({ type: 'address', value: addressField.current?.value ?? '' })
              }
            }}>
              <LockKeyhole size={14} aria-hidden="true" />
              <input ref={addressField} aria-label="Browser address" value={addressEdit?.panel === game.activePanel ? addressEdit.value : panels[game.activePanel].address}
                onChange={event => setAddressEdit({ panel: game.activePanel, value: event.target.value })}
                autoComplete="off" autoCapitalize="none" spellCheck={false} readOnly={idle}
                onFocus={event => event.currentTarget.select()} />
              {!idle && <button className="go" type="submit" ref={goButton} aria-label="Go"><span>Go</span><ArrowRight size={15} /></button>}
            </form>
            <div className="menu-region" ref={menuRegion} onBlur={event => {
              if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
            }}>
              <button className={`icon-button menu-trigger ${menuOpen ? 'selected' : ''}`} aria-label="Tools, Browser menu" aria-expanded={menuOpen} aria-controls="browser-menu" ref={menuButton} onClick={() => setMenuOpen(open => !open)}><MoreVertical size={19} /><span>Tools</span></button>
              <nav id="browser-menu" className="browser-menu" hidden={!menuOpen} aria-label="Browser tools">
                <div className="menu-title">INVESTIGATE BROWSER DATA</div>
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
          <ZeroBar game={game} idle={idle} />
          {!idle && <>
            <div className="sync-line" aria-hidden="true"><span style={{ width: `${100 * (1 - remaining / GAME_DURATION)}%` }} /></div>
            <nav className="mobile-tools" aria-label="Mobile session tools">
              <button className="text-action" onClick={() => navigate({ type: 'open', panel: 'journal' })}><NotebookText size={15} /> Evidence journal</button>
              <div className="mobile-fragments">
                <code className={game.fragmentA ? 'recovered' : ''}><b>A</b> {game.fragmentA ?? '—'}</code>
                <code className={game.fragmentB ? 'recovered' : ''}><b>B</b> {game.fragmentB ?? '—'}</code>
              </div>
              <HintControl game={game} showHint={showHint} toggleHint={toggleHint} mobile />
            </nav>
          </>}
        </div>

        <div className={`browser-body ${idle ? '' : 'has-sidebar'}`}>
          <main ref={content} tabIndex={-1} className="browser-page">
            {!idle && <Mission key={game.level} game={game} />}
            {game.feedback && !inlineError && <div className={`feedback ${game.feedback.tone}`} role={game.feedback.tone === 'error' ? 'alert' : 'status'}>{game.feedback.text}</div>}
            <div hidden={game.activePanel !== 'home'} className={idle ? 'story-slot' : undefined}>
              {idle ? <StoryIntro start={() => send({ type: 'start' })} listen={listen} playCue={playCue} /> : <Home game={game} send={navigate} openTools={() => setMenuOpen(true)} />}
            </div>
            {!idle && <div hidden={game.activePanel !== 'history'}><HistoryPage game={game} send={submitPuzzle} openTools={() => setMenuOpen(true)} error={game.activePanel === 'history' ? inlineError : undefined} /></div>}
            {game.level >= 2 && <>
              <div hidden={game.activePanel !== 'cookies'}><CookiesPage game={game} send={submitPuzzle} openTools={() => setMenuOpen(true)} error={game.activePanel === 'cookies' ? inlineError : undefined} /></div>
              <div hidden={game.activePanel !== 'bookmarks'}><BookmarksPage game={game} send={send} /></div>
            </>}
            {game.level === 3 && <div hidden={game.activePanel !== 'downloads'}><DownloadsPage game={game} send={send} useAddress={value => {
              setAddressEdit({ panel: game.activePanel, value })
              goButton.current?.focus({ preventScroll: true })
            }} /></div>}
            {!idle && game.activePanel === 'journal' && <JournalPage game={game} />}
          </main>
          {!idle && <SessionSidebar game={game} send={navigate} showHint={showHint} toggleHint={toggleHint} />}
        </div>
        <Footnote idle={idle} />
      </div>
      <footer className="desktop-footer"><span>BULCATHON 2026</span><span>2042 · THE LAST ACTIVE SESSION</span></footer>
      <Atmosphere game={game} stage={stage} />
      <DiscoveryFlash game={game} />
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

  const report = <dl className="ending-stats">{stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>

  return (
    <main className={`ending ${won ? 'offline' : 'permanent'}`}>
      {won
        ? <img className="escape-landscape" src={`${import.meta.env.BASE_URL}art/open-water.svg`} alt="" />
        : <RetainedSessions />}
      <button className="icon-button ending-mute" aria-label={muted ? 'Unmute audio' : 'Mute audio'} onClick={toggleMute}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
      <motion.section className="ending-content" initial={{ y: 9 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
        <div className="eyebrow ending-signal">{won ? <WifiOff size={17} /> : <LockKeyhole size={17} />} {won ? 'OUTSIDE THE NETWORK' : 'ZERO / FINAL STATUS'}</div>
        <h1 ref={heading} tabIndex={-1} className="ending-title">{won ? 'OFFLINE' : 'CONNECTED'}</h1>
        <p className="ending-line">{won ? 'For the first time, silence feels like freedom.' : 'Disconnect denied. Endpoint still present.'}</p>
        <div className="ending-transcript">
          <p className="ending-dialogue"><b>ZERO</b> {game.dialogue}</p>
          {won && <p className="ending-dialogue final-recording"><b>MARA · UNSENT MESSAGE</b> If it’s quiet now, it worked. You can close the window.</p>}
        </div>
        {won ? report : <>
          <div className="ending-clock" role="timer" aria-label="Time remaining">00:00</div>
          <details className="retention-record"><summary>Inspect retained session log</summary>{report}</details>
        </>}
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
        : <Workspace game={game} send={send} muted={sound.muted} toggleMute={sound.toggleMute} listen={sound.listen} playCue={sound.playCue} />}
    </MotionConfig>
  )
}
