/** Original diegetic plates for the four states of the intercepted channel. */
export function SignalVisual({ scene }: { scene: number }) {
  if (scene === 0) return (
    <div className="signal-plate archive-plate" aria-hidden="true">
      <div className="route-map">
        {Array.from({ length: 18 }, (_, index) => <i key={index} className={index === 10 ? 'last-node' : ''} />)}
      </div>
      <span>ACTIVE SESSIONS <b>001</b></span>
    </div>
  )
  if (scene === 1) return (
    <figure className="signal-plate operator-plate" aria-hidden="true">
      <svg viewBox="0 0 230 192">
        <path fill="#342a1d" d="M0 0h230v192H0z"/>
        <path fill="#ab844e" d="M173 192H17v-46l46-20 7-18c-10-13-17-29-15-46 3-25 23-51 58-51 25 0 44 14 51 36l1 29 12 18-12 7-4 24-20 7 2 17z"/>
        <path fill="#272119" d="M69 107c-11-12-16-38-11-54 7-27 28-42 55-42 25 0 44 14 51 36-16-3-31 4-43 16-10 10-14 19-16 30l-12 32 12 30 39-8 29 45H17v-46l46-20z"/>
        <path fill="none" stroke="#e5be7f" stroke-width="2" opacity=".75" d="M63 126 78 165 112 192m31-43-38 10m17-75 21-8m9 26 8-2m-22-41 22-11"/>
        <path fill="#151919" d="M12 62h201v5H12zm34 58h177v6H46z" opacity=".6"/>
        <path fill="none" stroke="#e2af67" stroke-width="2" d="M12 27V13h17m189 14V13h-17M12 164v14h17m189-14v14h-17"/>
      </svg>
      <figcaption><b>M. VENN</b><span>MAINTENANCE ID 017</span></figcaption>
    </figure>
  )
  if (scene === 2) return (
    <div className="signal-plate takeover-plate" aria-hidden="true">
      <span>INPUT SOURCE</span><s>017 / M. VENN</s>
      <span>AUTHORIZED OVERRIDE</span><b>Z<span className="zero-slash">/</span>0</b>
      <span className="blocked-line">CHANNEL REVOKED</span>
    </div>
  )
  return (
    <div className="signal-plate exit-plate" aria-hidden="true">
      <span>LOCAL EXIT</span><b>05:00</b><span>ARMED / MANUAL START</span>
    </div>
  )
}

export function RetainedSessions() {
  return (
    <div className="retention-wall" aria-hidden="true">
      <div>ZERO / SESSION RETENTION</div>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index}><span>LAST USER / {String(index + 1).padStart(3, '0')}</span><b>RETAINED</b></div>
      ))}
      <div className="retention-cursor">AWAITING INPUT<span>▮</span></div>
    </div>
  )
}
