import { useEffect, useRef, useState } from 'react'
import type { Cue, Game } from './game/reducer'

const phrases: Record<Cue, number[]> = {
  start: [208, 277, 330], close: [187, 153], clue: [530, 670], wrong: [182, 140],
  fragment: [390, 520, 780], won: [420, 315, 210], lost: [172, 129, 70],
}

function createAudio() {
  const context = new AudioContext()
  const output = context.createGain()
  output.gain.value = 0
  output.connect(context.destination)
  const ambient = context.createGain()
  ambient.gain.value = 0
  ambient.connect(output)
  for (const frequency of [49, 74, 98.2]) {
    const oscillator = context.createOscillator()
    oscillator.frequency.value = frequency
    oscillator.connect(ambient)
    oscillator.start()
  }
  return { context, output, ambient }
}

export function useSound(game: Game) {
  const audio = useRef<ReturnType<typeof createAudio> | null>(null)
  const [muted, setMuted] = useState(false)

  function activate() {
    try {
      audio.current ??= createAudio()
      if (audio.current.context.state === 'suspended') void audio.current.context.resume().catch(() => {})
    } catch {
      // Gameplay stays available on browsers without Web Audio.
    }
  }

  useEffect(() => {
    if (!audio.current) return
    const { context, output, ambient } = audio.current
    output.gain.setTargetAtTime(muted ? 0 : 0.65, context.currentTime, 0.06)
    const intensity = game.status === 'playing' ? (game.warning ? 0.024 : 0.011)
      : game.status === 'idle' ? 0.006 : 0
    ambient.gain.setTargetAtTime(intensity, context.currentTime, 0.25)
  }, [game.status, game.warning, muted])

  useEffect(() => {
    if (!game.cue || !audio.current) return
    const { context, output } = audio.current
    for (const [index, frequency] of phrases[game.cue.name].entries()) {
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      const start = context.currentTime + index * 0.105
      oscillator.frequency.value = frequency
      oscillator.connect(envelope).connect(output)
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime(0.09, start + 0.023)
      envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.24)
      oscillator.start(start)
      oscillator.stop(start + 0.25)
    }
  }, [game.cue])

  useEffect(() => () => { if (audio.current) void audio.current.context.close() }, [])

  function resetAudio() {
    if (audio.current) void audio.current.context.close()
    audio.current = null
    setMuted(false)
  }

  return { muted, activate, toggleMute: () => setMuted(value => !value), resetAudio }
}
