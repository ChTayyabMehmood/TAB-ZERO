import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Delete, RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { shiftToken } from './game/puzzles'

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const segment = 360 / alphabet.length
const center = 116

function letterPoint(index: number, radius: number) {
  const radians = index * segment * Math.PI / 180
  return { x: center + radius * Math.sin(radians), y: center - radius * Math.cos(radians) }
}

export function CipherWheel({ encrypted, shift }: { encrypted: string; shift: number }) {
  return (
    <svg className="cipher-wheel" viewBox="0 0 232 232" aria-hidden="true">
      <circle cx={center} cy={center} r="111" className="wheel-rim" />
      <circle cx={center} cy={center} r="81" className="wheel-rim" />
      <circle cx={center} cy={center} r="53" className="wheel-rim" />
      {[...alphabet].map((letter, index) => {
        const outer = letterPoint(index, 96)
        const inner = letterPoint(index, 67)
        const isTokenLetter = encrypted.includes(letter)
        return <g key={letter} className={isTokenLetter ? 'wheel-pair active' : 'wheel-pair'}>
          {isTokenLetter && <>
            <line x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} />
            <circle cx={outer.x} cy={outer.y} r="10" />
            <circle cx={inner.x} cy={inner.y} r="10" />
          </>}
          <text x={outer.x} y={outer.y}>{letter}</text>
          <text className="wheel-inner-letter" x={inner.x} y={inner.y}>{shiftToken(letter, shift)}</text>
        </g>
      })}
      <motion.g style={{ transformOrigin: '116px 116px' }} initial={false} animate={{ rotate: -shift * segment }} transition={{ duration: 0.2 }}>
        <circle cx={center} cy={center} r="49" className="wheel-ticks" />
        <path className="wheel-pointer" d="M112 71h8l-4 8z" />
      </motion.g>
      <text x={center} y="106" className="wheel-label">LETTER SHIFT</text>
      <text x={center} y="129" className="wheel-value">{shift > 0 ? '+' : ''}{shift}</text>
    </svg>
  )
}

export function KeyAssembler({ order, identity, useAddress }: {
  order: string; identity: string; useAddress: (address: string) => void
}) {
  const [positions, setPositions] = useState<number[]>([])
  const key = positions.map(index => identity[index]).join('')
  const full = positions.length === order.length
  const addressButton = useRef<HTMLButtonElement>(null)

  function choose(index: number) {
    setPositions(current => current.length < order.length ? [...current, index] : current)
    if (positions.length === order.length - 1) addressButton.current?.focus({ preventScroll: true })
  }

  return (
    <section className="key-assembler" aria-labelledby="key-title">
      <h2 id="key-title">Reconstruct the emergency key</h2>
      <p>Use the protocol to choose characters from Fragment B. Each selection fills the next slot.</p>
      <div className="assembler-fragment">
        <span className="eyebrow">FRAGMENT A <b>Reading order</b></span>
        <div className="assembler-tiles" aria-label="Reading order">
          {[...order].map((digit, index) => <code key={index}>{digit}</code>)}
        </div>
      </div>
      <div className="assembler-fragment">
        <span className="eyebrow">FRAGMENT B <b>Choose a character</b></span>
        <div className="assembler-tiles">
          {[...identity].map((char, index) => <button className="character-tile" key={index} type="button"
            aria-disabled={full} onClick={() => choose(index)}>
            <small>{index + 1}</small><code>{char}</code>
            <span className="sr-only"> Add {char} from position {index + 1}</span>
          </button>)}
        </div>
      </div>
      <div className="key-draft">
        <div className="key-address" aria-hidden="true">
          <code>zero://escape/</code>
          <div className="key-slots">{[...order].map((_, index) => <code key={index} data-next={index === positions.length}>{key[index] ?? '·'}</code>)}</div>
        </div>
        <p className="sr-only" role="status">{key ? `Draft: ${[...key].join(' ')}. ` : ''}{positions.length} of {order.length} slots filled.</p>
        <div className="key-actions">
          <button className="text-action" aria-disabled={!positions.length} onClick={() => setPositions(current => current.slice(0, -1))}><Delete size={16} /> Undo</button>
          <button className="text-action" aria-disabled={!positions.length} onClick={() => setPositions([])}><RotateCcw size={15} /> Clear key</button>
          <button className="primary" ref={addressButton} aria-disabled={!full} onClick={() => {
            if (full) useAddress(`zero://escape/${key}`)
          }}>Put in address bar <ArrowRight size={16} /></button>
        </div>
      </div>
      <p className="puzzle-help">Once the address is in the bar, choose <strong>Go</strong> or press Enter to try it.</p>
    </section>
  )
}

export function ShiftControls({ shift, setShift }: { shift: number; setShift: (value: number) => void }) {
  return (
    <>
      <div className="shift-controls" aria-label="Decoder controls">
        <button type="button" className="wheel-step" aria-label="Backward, decrease decoder shift" onClick={() => setShift(shift === -25 ? 0 : shift - 1)}><ArrowLeft size={15} /> Backward</button>
        <output className="mono shift-value" aria-labelledby="shift-label">{shift}</output>
        <button type="button" className="wheel-step" aria-label="Forward, increase decoder shift" onClick={() => setShift(shift === 25 ? 0 : shift + 1)}>Forward <ArrowRight size={15} /></button>
      </div>
      <button type="button" className="text-action reset-shift" onClick={() => setShift(0)}><RotateCcw size={14} /> Reset decoder</button>
    </>
  )
}
