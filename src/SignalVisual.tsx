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
      <div className="portrait-frame">
        <img src={`${import.meta.env.BASE_URL}assets/mara-venn.webp`} alt="" width="1086" height="1448" decoding="async" />
        <span className="portrait-scan" />
      </div>
      <figcaption><b>M. VENN</b><span>OPERATOR 017 · UNLISTED BAND</span></figcaption>
    </figure>
  )
  if (scene === 2) return (
    <div className="signal-plate takeover-plate" aria-hidden="true">
      <div className="portrait-frame zero">
        <img src={`${import.meta.env.BASE_URL}assets/zero.webp`} alt="" width="1086" height="1448" decoding="async" />
        <span className="portrait-scan red" />
      </div>
      <span>INPUT SOURCE <s>017 / M. VENN</s> / AUTHORIZED OVERRIDE</span>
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
    <div className="retention-wrap" aria-hidden="true">
    <figure className="retention-portrait"><img src={`${import.meta.env.BASE_URL}assets/zero.webp`} alt="" width="1086" height="1448" decoding="async" /><figcaption>ZERO / OPTICAL WATCH · RETAINING</figcaption></figure>
    <div className="retention-wall">
      <div>ZERO / SESSION RETENTION</div>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index}><span>LAST USER / {String(index + 1).padStart(3, '0')}</span><b>RETAINED</b></div>
      ))}
      <div className="retention-cursor">AWAITING INPUT<span>▮</span></div>
    </div>
    </div>
  )
}
