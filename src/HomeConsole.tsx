import { ArrowRight, Bookmark, Cookie, Download, History, LockKeyhole, NotebookText, ShieldAlert, Terminal, Zap } from 'lucide-react'
import { clues, records } from './game/puzzles'
import type { Game, GameAction, Panel } from './game/reducer'

/**
 * In-session New Tab: an interactive investigation console replacing the empty page.
 * Pure presentation — all actions flow through the existing reducer dispatch.
 */
export function Home({ game, send, openTools }: { game: Game; send: (a: GameAction) => void; openTools: () => void }) {
  const has = (c: keyof typeof clues) => game.discoveredClues.includes(c)
  const tools: { panel: Panel; icon: typeof History; title: string; sub: string; state: 'open' | 'current' | 'locked' | 'done'; note: string }[] = [
    { panel: 'history', icon: History, title: 'History', sub: 'Deleted browsing records', state: game.fragmentA ? 'done' : 'open', note: game.fragmentA ? 'Fragment A secured' : has('archive') ? '4 records recovered — reconstruct the trail' : 'Local archive contains restorable entries' },
    { panel: 'cookies', icon: Cookie, title: 'Cookies', sub: game.level < 2 ? 'Locked' : 'developer_token', state: game.level < 2 ? 'locked' : game.fragmentB ? 'done' : 'open', note: game.level < 2 ? 'Sealed until Chapter 01 completes' : game.fragmentB ? 'Fragment B secured' : has('cookie') ? 'Stored identity isolated — decode it' : 'One stored value looks wrong' },
    { panel: 'bookmarks', icon: Bookmark, title: 'Bookmarks', sub: 'Hidden folder', state: game.level < 2 ? 'locked' : has('bookmark') ? 'done' : 'open', note: game.level < 2 ? 'Sealed until Chapter 01 completes' : has('bookmark') ? 'Recovery note captured' : 'A developer left something saved' },
    { panel: 'downloads', icon: Download, title: 'Downloads', sub: game.level < 3 ? 'Locked' : 'emergency_protocol.txt', state: game.level < 3 ? 'locked' : has('protocol') ? 'done' : 'open', note: game.level < 3 ? 'Sealed until Fragment B is restored' : has('protocol') ? 'Shutdown protocol open' : 'One retained file waits in cache' },
    { panel: 'journal', icon: NotebookText, title: 'Evidence journal', sub: `${game.discoveredClues.length} / 4 clues`, state: 'open', note: 'Every recovered clue, kept safe' },
  ]
  const objective = game.level === 1
    ? 'Recover Mara’s deleted history.'
    : game.level === 2 ? 'Recover Mara’s encrypted identity.' : 'Combine your recovered fragments.'
  const mission = game.level === 1
    ? (has('archive') ? 'Use the ↑ ↓ buttons to put the four records in time order (earliest first), then press Submit sequence.' : 'Your first step: open History and press “Recover Deleted Records” to investigate the deleted records.')
    : game.level === 2
      ? (!has('cookie') && !has('bookmark') ? 'Find the token in Cookies and investigate Bookmarks for decoding instructions.'
        : !has('bookmark') ? 'Now open Bookmarks and press “Open bookmark” to read the decoding instructions.'
          : !has('cookie') ? 'Now open Cookies and press “developer_token” to inspect the stored token.'
            : 'In Cookies, use Backward or Forward to apply the rule from Bookmarks, then press Submit token.')
      : (has('protocol') ? 'In Downloads, press the numbered tiles in the order shown by Fragment A. When the address is full, press “Put in address bar”, then Go.' : 'Open Downloads and press “Open file” to investigate the emergency protocol.')
  const next = tools.find(t => t.state === 'open' || t.state === 'current')

  return (
    <article className="utility-page intercepted home-console">
      <div className="console-grid" aria-hidden="true" />
      <header className="console-head">
        <div>
          <span className="eyebrow"><ShieldAlert size={13} /> ZERO BROWSER · SESSION HELD</span>
          <h1>Stay connected.</h1>
        </div>
        <div className="console-signal" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
      </header>
      <section className="console-mission" aria-label="Chapter objective">
        <div className="console-mission-copy">
          <span className="mono console-kicker">MISSION 0{game.level} OF 03</span>
          <h2>{objective}</h2>
          <p>{mission}</p>
        </div>
        {next && (
          <button className="primary console-next big" onClick={() => next.panel === 'journal' ? send({ type: 'open', panel: 'journal' }) : send({ type: 'open', panel: next.panel })}>
            {game.level === 1 && next.panel === 'history' ? 'OPEN HISTORY' : `OPEN ${next.title.toUpperCase()}`} <ArrowRight size={20} />
          </button>
        )}
      </section>
      <button className="primary console-open-tools" onClick={openTools}><Terminal size={15} /> Investigate browser tools <ArrowRight size={16} /></button>
      <p className="console-howto"><b>How to play:</b> open a tool below, find the clue, solve the puzzle in it. Stuck? Use <b>Hint</b> or <b>Evidence journal</b> on the right.</p>
      <section className="console-tools" aria-label="Investigation tools">
        {tools.map(({ panel, icon: Icon, title, sub, state, note }) => {
          const locked = state === 'locked'
          return (
            <button key={panel} className={`tool-card ${state}`} aria-label={panel === 'history' ? 'Inspect History records' : undefined} aria-disabled={locked} onClick={() => {
              if (locked) { openTools(); return }
              send({ type: 'open', panel })
            }}>
              <span className="tool-icon"><Icon size={19} /></span>
              <span className="tool-body">
                <b>{title}</b>
                <small className="mono">{sub}</small>
                <em>{note}</em>
              </span>
              <span className="tool-state">{locked ? <LockKeyhole size={14} /> : state === 'done' ? '✓' : <ArrowRight size={15} />}</span>
            </button>
          )
        })}
      </section>
      <section className="console-ledger" aria-label="Recovered fragments">
        <div className={`ledger-frag ${game.fragmentA ? 'on' : ''}`}>
          <span className="mono">FRAGMENT A · READING ORDER</span>
          <strong>{game.fragmentA ?? '— — — —'}</strong>
          <small>{game.fragmentA ? 'Restored from History' : 'Locked in History'}</small>
        </div>
        <div className={`ledger-frag ${game.fragmentB ? 'on' : ''}`}>
          <span className="mono">FRAGMENT B · IDENTITY</span>
          <strong>{game.fragmentB ?? '— — — —'}</strong>
          <small>{game.fragmentB ? 'Restored from the stolen channel' : 'Locked in Cookies'}</small>
        </div>
        <div className="ledger-trace">
          <span className="mono"><Terminal size={12} /> RECOVERED TRACE</span>
          {game.discoveredClues.length === 0
            ? <p>No evidence yet. Start with <b>History</b>.</p>
            : <ul>{game.discoveredClues.map(id => <li key={id}><Zap size={11} /> {clues[id].title}</li>)}</ul>}
          {has('archive') && <p className="ledger-hint mono">{records.length} records · {records.map(r => r.time).join(' / ')}</p>}
        </div>
      </section>
    </article>
  )
}
