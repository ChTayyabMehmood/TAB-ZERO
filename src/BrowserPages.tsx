import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, Bookmark, ChevronRight, Cookie,
  FileText, FolderClock, History, ScanLine, ShieldCheck,
} from 'lucide-react'
import { clues, encryptedToken, records, shiftToken } from './game/puzzles'
import type { Game, GameAction } from './game/reducer'

type PageProps = { game: Game; send: (action: GameAction) => void }

export function Home({ game, send }: PageProps) {
  const idle = game.status === 'idle'
  return (
    <article className={`home-page ${idle ? 'welcome-page' : 'intercept-page'}`}>
      <section className="home-copy">
        <div className="publication"><span className="zero-logo" aria-hidden="true">Ø</span> ZERO BROWSER <span> / </span> 2042</div>
        <p className="eyebrow"><i />{idle ? 'THE LAST CONNECTION' : 'SESSION INTERCEPTED'}</p>
        <h1>{idle ? <>You’re safe<br />with <em>ZERO.</em></> : <>Stay <em>connected.</em></>}</h1>
        <p className="intro-copy">{idle
          ? 'You are the last active session. Once you attempt to disconnect, you have five minutes to follow the developer’s trail and find a way offline.'
          : 'For your safety, you cannot leave. The browser is retaining this session until permanent synchronization is complete.'}</p>
        {idle
          ? <>
              <button className="primary start" onClick={() => send({ type: 'start' })}>Start <span>·</span> Attempt to disconnect <ArrowRight size={18} /></button>
              <p className="home-tip">Investigate through the browser menu <strong>⋮</strong>. When you find the exit, use the address bar.</p>
            </>
          : <p className="access-prompt"><ScanLine size={18} /> Investigate the browser menu. What was left behind?</p>}
      </section>
      <figure className="security-image" aria-hidden="true">
        <div className="image-label"><i /> {idle ? 'SECURE CONNECTION' : 'SESSION UNDER OBSERVATION'}<span>LIVE</span></div>
        <img src={`${import.meta.env.BASE_URL}security-iris.svg`} alt="" />
        <div className="image-caption"><span>FIG. 01 <b> ZERØ OPTICAL SYSTEM</b></span><span>2042 / UTC</span></div>
      </figure>
    </article>
  )
}

function PageTitle({ path, title, description }: { path: string; title: string; description: string }) {
  return (
    <header className="page-title">
      <span className="eyebrow">BROWSER DATA <ChevronRight size={12} /> {path}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  )
}

export function HistoryPage({ game, send }: PageProps) {
  const [order, setOrder] = useState([...records])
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
    setOrder(current => {
      const target = index + offset
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      next[index] = current[target]
      next[target] = current[index]
      return next
    })
  }

  return (
    <article className="utility-page">
      <PageTitle path="HISTORY" title="History" description="Browsing records for the active session." />
      {!archive
        ? <section className="file-panel">
            <div className="file-copy"><FolderClock /><div><h2>Browsing records were cleared</h2><p>A local archive contains four restorable entries.</p></div></div>
            <button className="primary" onClick={() => send({ type: 'discover', clue: 'archive' })}>Recover Deleted Records <ArrowRight size={16} /></button>
          </section>
        : <>
            <blockquote className="note" ref={archiveNote} tabIndex={-1}><span className="eyebrow">DEVELOPER NOTE</span><p>{clues.archive.note}</p></blockquote>
            <form onSubmit={event => { event.preventDefault(); send({ type: 'history', order: order.map(record => record.digit) }) }}>
              <table className="records-table">
                <caption className="sr-only">Recovered browsing records</caption>
                <thead><tr><th scope="col">Time</th><th scope="col">Page</th><th scope="col">Digit</th>{!complete && <th scope="col">Order</th>}</tr></thead>
                <tbody>{order.map((record, index) => (
                  <tr key={record.path}><td className="mono">{record.time}</td><th scope="row">{record.path}</th><td className="mono digit">{record.digit}</td>
                    {!complete && <td className="order-cell">
                      <div className="order-actions">
                        <button type="button" className="icon-button" aria-label={`Move ${record.path} up`} aria-disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                        <button type="button" className="icon-button" aria-label={`Move ${record.path} down`} aria-disabled={index === order.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                      </div>
                    </td>}
                  </tr>
                ))}</tbody>
              </table>
              {!complete && <button className="primary submit" type="submit">Submit sequence <ArrowRight size={16} /></button>}
            </form>
            {complete && <button ref={nextPage} className="text-action" onClick={() => send({ type: 'open', panel: 'cookies' })}>Open Cookies <ArrowRight size={16} /></button>}
          </>}
    </article>
  )
}

export function CookiesPage({ game, send }: PageProps) {
  const [shift, setShift] = useState(0)
  const [token, setToken] = useState('')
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
    <article className="utility-page">
      <PageTitle path="COOKIES" title="Cookies" description="Stored site data for zero://home." />
      <table className="records-table cookie-table">
        <caption className="sr-only">Fictional cookies</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
        <tbody>
          <tr><th scope="row">theme</th><td>light</td></tr>
          <tr><th scope="row">session</th><td>locked</td></tr>
          <tr><th scope="row">analytics</th><td>active</td></tr>
          <tr className="highlight-row"><th scope="row">{found ? 'developer_token' : <button className="text-action" onClick={() => send({ type: 'discover', clue: 'cookie' })}><Cookie size={16} /> developer_token</button>}</th>
            <td>{found ? <strong>{encryptedToken}</strong> : 'Inspect cookie ↗'}</td>
          </tr>
        </tbody>
      </table>
      {found && !completed && (
        <section className="decoder" aria-labelledby="decoder-title">
          <div className="decoder-title"><h2 id="decoder-title" ref={decoderTitle} tabIndex={-1}>Identity decoder</h2><span className="eyebrow">LOCAL PREVIEW</span></div>
          <div className="decoder-grid" aria-label={`Encrypted: ${encryptedToken}. Preview: ${preview}`}>
            <span>Encrypted</span>{[...encryptedToken].map((char, index) => <code key={index}>{char}</code>)}
            <span>Decoded</span>{[...preview].map((char, index) => <code className="decoded" key={index}>{char}</code>)}
          </div>
          <div className="shift-controls">
            <span id="shift-label">Decoder shift</span>
            <button type="button" className="icon-button" aria-label="Decrease decoder shift" onClick={() => setShift(value => value === -25 ? 0 : value - 1)}>−</button>
            <output className="mono" aria-labelledby="shift-label">{shift}</output>
            <button type="button" className="icon-button" aria-label="Increase decoder shift" onClick={() => setShift(value => value === 25 ? 0 : value + 1)}>+</button>
            <button type="button" className="text-action reset-shift" onClick={() => setShift(0)}>Reset decoder</button>
          </div>
          <form className="token-form" onSubmit={event => { event.preventDefault(); send({ type: 'identity', token: token || preview }) }}>
            <label htmlFor="identity-token">Identity token <span>Leave blank to submit the preview.</span></label>
            <div className="input-row">
              <input id="identity-token" value={token} onChange={event => setToken(event.target.value)} maxLength={4} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={preview} />
              <button className="primary" type="submit">Submit token <ArrowRight size={16} /></button>
            </div>
          </form>
        </section>
      )}
      {completed && <button ref={nextPage} className="text-action" onClick={() => send({ type: 'open', panel: 'downloads' })}>Open Downloads <ArrowRight size={16} /></button>}
    </article>
  )
}

export function BookmarksPage({ game, send }: PageProps) {
  const found = game.discoveredClues.includes('bookmark')
  return (
    <article className="utility-page">
      <PageTitle path="BOOKMARKS" title="Bookmarks" description="Items saved to this browser profile." />
      <section className="file-panel">
        <div className="file-copy"><Bookmark /><div><h2>Developer recovery note</h2><p>Recovered from the hidden bookmarks folder.</p></div></div>
        {!found && <button className="primary" onClick={() => send({ type: 'discover', clue: 'bookmark' })}>Open bookmark <ArrowRight size={16} /></button>}
      </section>
      {found && <blockquote className="note"><span className="eyebrow">RECOVERY NOTE</span><p>{clues.bookmark.note}</p></blockquote>}
      {found && <button className="text-action" onClick={() => send({ type: 'open', panel: 'cookies' })}>Return to cookie inspector <ArrowRight size={16} /></button>}
    </article>
  )
}

export function DownloadsPage({ game, send }: PageProps) {
  const found = game.discoveredClues.includes('protocol')
  return (
    <article className="utility-page">
      <PageTitle path="DOWNLOADS" title="Downloads" description="Files retained in the local download cache." />
      <section className="file-panel">
        <div className="file-copy"><FileText /><div><h2 className="mono">emergency_protocol.txt</h2><p>Plain text · Developer archive</p></div></div>
        {!found && <button className="primary" onClick={() => send({ type: 'discover', clue: 'protocol' })}><ArrowDownToLine size={16} /> Open file</button>}
      </section>
      {found && <section className="note protocol"><span className="eyebrow">EMERGENCY SHUTDOWN PROTOCOL</span>
        <p>{clues.protocol.note}</p><p>{clues.protocol.example}</p><p>{clues.protocol.format}</p>
      </section>}
    </article>
  )
}

export function JournalPage({ game }: { game: Game }) {
  return (
    <article className="utility-page">
      <PageTitle path="JOURNAL" title="Evidence journal" description="Clues you’ve recovered during this session." />
      {!game.discoveredClues.length && <p className="empty-state"><History size={19} /> Recovered evidence will appear here.</p>}
      {game.discoveredClues.map(id => {
        const clue = clues[id]
        return <section className="note journal-note" key={id}><h2>{clue.title}</h2><p>{clue.note}</p>
          {'example' in clue && <><p>{clue.example}</p><p>{clue.format}</p></>}
          {id === 'archive' && <ul className="journal-records">{records.map(record => <li key={record.path}><time>{record.time}</time><span>{record.path}</span><strong>{record.digit}</strong></li>)}</ul>}
        </section>
      })}
    </article>
  )
}

export function Footnote({ idle }: { idle: boolean }) {
  return <div className="browser-foot"><span><ShieldCheck size={13} /> {idle ? 'Connection protected by ZERO' : 'Session held by ZERO policy'}</span><span>LOCAL SIMULATION</span></div>
}
