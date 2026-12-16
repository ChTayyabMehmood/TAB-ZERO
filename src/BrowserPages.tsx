import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, Bookmark, Check, ChevronRight, Cookie,
  FileText, FolderClock, History, ShieldCheck, Star,
} from 'lucide-react'
import { CipherWheel, KeyAssembler, ShiftControls } from './RecoveryTools'
import { clues, encryptedToken, records, shiftToken } from './game/puzzles'
import type { Game, GameAction } from './game/reducer'

type PageProps = { game: Game; send: (action: GameAction) => void }

export { Home } from './HomeConsole'

function PageTitle({ path, title, description }: { path: string; title: string; description?: string }) {
  return (
    <header className="page-title">
      <span className="eyebrow">BROWSER DATA <ChevronRight size={12} /> {path}</span>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  )
}

export function HistoryPage({ game, send, openTools, error }: PageProps & { openTools: () => void; error?: string }) {
  const [order, setOrder] = useState([...records])
  const [movement, setMovement] = useState('')
  const archive = game.discoveredClues.includes('archive')
  const complete = game.fragmentA !== null
  const archiveNote = useRef<HTMLQuoteElement>(null)
  const nextPage = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (archive) archiveNote.current?.focus({ preventScroll: true })
  }, [archive])

  useEffect(() => {
    if (complete) nextPage.current?.focus({ preventScroll: true })
  }, [complete])

  function move(index: number, offset: number) {
    const target = index + offset
    if (target < 0 || target >= order.length) return
    const next = [...order]
    next[index] = order[target]
    next[target] = order[index]
    setOrder(next)
    setMovement(`${order[index].path} moved to slot ${target + 1} of ${order.length}.`)
  }

  return (
    <motion.article className="utility-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      <PageTitle path="HISTORY" title="History" description={archive ? undefined : "Browsing records for the active session."} />
      {!archive
        ? <section className="file-panel evidence-object">
            <div className="file-copy"><span className="object-glyph"><FolderClock size={26} /></span><div><span className="mono object-tag">EVIDENCE 01 · LOCAL ARCHIVE</span><h2>Browsing records were cleared</h2><p>A local archive contains four restorable entries.</p></div></div>
            <button className="primary recover-btn" onClick={() => send({ type: 'discover', clue: 'archive' })}><FolderClock size={16} /> Recover Deleted Records <ArrowRight size={16} /></button>
            <div className="file-preview" aria-hidden="true"><i /><i /><i /><i /></div>
          </section>
        : <>
            <blockquote className="note" ref={archiveNote} tabIndex={-1}><span className="eyebrow">DEVELOPER NOTE</span><p>{clues.archive.note}</p></blockquote>
            <form onSubmit={event => { event.preventDefault(); send({ type: 'history', order: order.map(record => record.digit) }) }}>
              <div className="puzzle-heading"><h2>Reconstruct the trail</h2><p>Use ↑ and ↓ to move each record. The sequence is read from top to bottom.</p></div>
              <div className="sr-only" role="status">{movement}</div>
              <table className="records-table">
                <caption className="sr-only">Recovered browsing records</caption>
                <thead><tr><th scope="col"><span className="sr-only">Slot</span></th><th scope="col">Time</th><th scope="col">Page</th><th scope="col">Digit</th>{!complete && <th scope="col">Order</th>}</tr></thead>
                <tbody>{order.map((record, index) => (
                  <motion.tr key={record.path} layout="position" transition={{ type: 'spring', stiffness: 520, damping: 38 }}>
                    <td className="trail-slot"><span>{index + 1}</span></td><td className="mono">{record.time}</td><th scope="row">{record.path}</th><td className="mono digit">{record.digit}</td>
                    {!complete && <td className="order-cell">
                      <div className="order-actions">
                        <button type="button" className="icon-button" aria-label={`Move ${record.path} up`} aria-disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                        <button type="button" className="icon-button" aria-label={`Move ${record.path} down`} aria-disabled={index === order.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                      </div>
                    </td>}
                  </motion.tr>
                ))}</tbody>
              </table>
              {!complete && <div className="puzzle-submit">
                {error && <p className="feedback error inline-feedback" role="alert">{error}</p>}
                <button className="primary submit" type="submit">Submit sequence <ArrowRight size={16} /></button>
              </div>}
            </form>
            {complete && <button ref={nextPage} className="text-action" onClick={openTools}>Continue investigation <ArrowRight size={16} /></button>}
          </>}
    </motion.article>
  )
}

export function CookiesPage({ game, send, openTools, error }: PageProps & { openTools: () => void; error?: string }) {
  const [shift, setShift] = useState(0)
  const [token, setToken] = useState('')
  const [manualEntry, setManualEntry] = useState(false)
  const found = game.discoveredClues.includes('cookie')
  const completed = game.fragmentB !== null
  const preview = shiftToken(encryptedToken, shift)
  const decoderTitle = useRef<HTMLHeadingElement>(null)
  const nextPage = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (found) decoderTitle.current?.focus({ preventScroll: true })
  }, [found])

  useEffect(() => {
    if (completed) nextPage.current?.focus({ preventScroll: true })
  }, [completed])
  return (
    <motion.article className="utility-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      <PageTitle path="COOKIES" title="Cookies" description={found ? undefined : "Stored site data for zero://home."} />
      <div className="page-meta mono" aria-hidden="true"><span><i className={found ? 'ok' : ''} /> {found ? '1 suspicious value isolated' : '4 stored values · 1 anomaly'}</span><span>{completed ? 'CHANNEL RESTORED' : 'STAGE 02 / 03'}</span></div>
      {found ? <p className="cookie-recovered"><Cookie size={15} /> <code>developer_token</code> <strong>{encryptedToken}</strong></p> : <table className="records-table cookie-table">
        <caption className="sr-only">Fictional cookies</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
        <tbody>
          <tr><th scope="row">theme</th><td>light</td></tr>
          <tr><th scope="row">session</th><td>locked</td></tr>
          <tr><th scope="row">analytics</th><td>active</td></tr>
          <tr className="highlight-row"><th scope="row"><button className="text-action" onClick={() => send({ type: 'discover', clue: 'cookie' })}><Cookie size={16} /> developer_token</button></th>
            <td>Inspect cookie ↗</td>
          </tr>
        </tbody>
      </table>}
      {found && !completed && (
        <section className="decoder" aria-labelledby="decoder-title">
          <div className="decoder-title"><h2 id="decoder-title" ref={decoderTitle} tabIndex={-1}>Identity decoder</h2></div>
          {!game.discoveredClues.includes('bookmark') && <p className="cipher-clue">The token is scrambled. Look for a developer note that tells you how it was changed.</p>}
          {game.discoveredClues.includes('bookmark') && <details className="rule-reference"><summary>Recovered rule</summary><p>{clues.bookmark.note}</p></details>}
          <div className="cipher-layout">
            <div className="wheel-display">
              <CipherWheel encrypted={encryptedToken} shift={shift} />
              <small>Outer ring · stored letters<br />Inner ring · candidate letters</small>
            </div>
            <div className="cipher-controls">
              <p className="puzzle-help">Use Backward or Forward to change the letters. The digits stay the same.</p>
              <div className={`decoder-grid shift-${Math.abs(shift)}`} aria-hidden="true">
                <span>Stored</span>{[...encryptedToken].map((char, index) => <code key={index}>{char}</code>)}
                <span>Candidate</span>{[...preview].map((char, index) => <code className={`decoded ${char !== encryptedToken[index] ? 'moved' : ''}`} key={index}>{char}</code>)}
              </div>
              <span className="sr-only" role="status">Candidate token: {[...preview].join(' ')}</span>
              <span className="sr-only" id="shift-label">Decoder shift</span>
              <ShiftControls shift={shift} setShift={setShift} />
              <form className="token-form" onSubmit={event => {
                event.preventDefault()
                send({ type: 'identity', token: manualEntry ? token : preview })
              }}>
                {error && <p className="feedback error inline-feedback" role="alert">{error}</p>}
                {manualEntry && <label htmlFor="identity-token">Identity token</label>}
                <div className="input-row">
                  {manualEntry && <input id="identity-token" value={token} onChange={event => setToken(event.target.value)} maxLength={4} autoComplete="off" autoCapitalize="characters" spellCheck={false} required />}
                  <button className="primary" type="submit">Submit token <ArrowRight size={16} /></button>
                </div>
                <button className="text-action manual-toggle" type="button" aria-expanded={manualEntry} onClick={() => setManualEntry(open => !open)}>
                  {manualEntry ? 'Use wheel candidate' : 'Enter a token manually'}
                </button>
              </form>
            </div>
          </div>
        </section>
      )}
      {completed && <button ref={nextPage} className="text-action" onClick={openTools}>Continue investigation <ArrowRight size={16} /></button>}
    </motion.article>
  )
}

export function BookmarksPage({ game, send }: PageProps) {
  const found = game.discoveredClues.includes('bookmark')
  return (
    <motion.article className="utility-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      <PageTitle path="BOOKMARKS" title="Bookmarks" description="Items saved to this browser profile." />
      <section className="file-panel evidence-object">
        <div className="file-copy"><span className="object-glyph amber"><Bookmark size={26} /></span><div><span className="mono object-tag">SAVED ITEM · HIDDEN FOLDER</span><h2>Developer recovery note</h2><p>Recovered from the hidden bookmarks folder.</p></div></div>
        {!found && <button className="primary recover-btn" onClick={() => send({ type: 'discover', clue: 'bookmark' })}><Bookmark size={16} /> Open bookmark <ArrowRight size={16} /></button>}
        <button className="pin-icon" type="button" aria-label="Bookmark pinned" aria-pressed={found} onClick={() => { if (!found) send({ type: 'discover', clue: 'bookmark' }) }}><Star size={18} /></button>
      </section>
      {found && <blockquote className="note"><span className="eyebrow">RECOVERY NOTE</span><p>{clues.bookmark.note}</p></blockquote>}
      {found && game.discoveredClues.includes('cookie') && <button className="text-action" onClick={() => send({ type: 'open', panel: 'cookies' })}>Return to cookie inspector <ArrowRight size={16} /></button>}
    </motion.article>
  )
}

export function DownloadsPage({ game, send, useAddress }: PageProps & { useAddress: (address: string) => void }) {
  const found = game.discoveredClues.includes('protocol')
  const protocolTitle = useRef<HTMLElement>(null)
  useEffect(() => { if (found) protocolTitle.current?.focus({ preventScroll: true }) }, [found])
  return (
    <motion.article className="utility-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      <PageTitle path="DOWNLOADS" title="Downloads" description={found ? undefined : "Files retained in the local download cache."} />
      {!found && <section className="file-panel evidence-object">
        <div className="file-copy"><span className="object-glyph red"><FileText size={26} /></span><div><span className="mono object-tag">RETAINED FILE · CACHE</span><h2 className="mono">emergency_protocol.txt</h2><p>Plain text · 1.2 KB · sealed</p></div></div>
        <button className="primary recover-btn danger" onClick={() => send({ type: 'discover', clue: 'protocol' })}><ArrowDownToLine size={16} /> Open file</button>
      </section>}
      {found && <>
        <details className="note protocol" open><summary className="protocol-title" ref={protocolTitle}>emergency_protocol.txt</summary>
          <p>{clues.protocol.note}</p><p>{clues.protocol.example}</p><p>{clues.protocol.format}</p>
        </details>
        {game.fragmentA && game.fragmentB && <KeyAssembler order={game.fragmentA} identity={game.fragmentB} useAddress={useAddress} />}
      </>}
    </motion.article>
  )
}

export function JournalPage({ game }: { game: Game }) {
  return (
    <motion.article className="utility-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      <PageTitle path="JOURNAL" title="Evidence journal" description="Clues you’ve recovered during this session." />
      {!game.discoveredClues.length && <p className="empty-state"><History size={19} /> Recovered evidence will appear here.</p>}
      {game.discoveredClues.map(id => {
        const clue = clues[id]
        return <section className="note journal-note" key={id}><h2>{clue.title}</h2><p>{clue.note}</p>
          {'example' in clue && <><p>{clue.example}</p><p>{clue.format}</p></>}
          {id === 'archive' && <ul className="journal-records">{records.map(record => <li key={record.path}><time>{record.time}</time><span>{record.path}</span><strong>{record.digit}</strong></li>)}</ul>}
        </section>
      })}
    </motion.article>
  )
}

export function Footnote({ idle }: { idle: boolean }) {
  return <div className="browser-foot"><span><ShieldCheck size={13} /> {idle ? 'Connection protected by ZERO' : 'Session held by ZERO policy'}</span><span>LOCAL SIMULATION</span></div>
}
