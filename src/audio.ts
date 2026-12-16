import { useCallback, useEffect, useRef, useState } from 'react'
import type { Cue, Game } from './game/reducer'

const phrases: Record<Cue, number[]> = {
  start: [208, 277, 330], close: [187, 153], clue: [530, 670], wrong: [182, 140],
  fragment: [196, 294, 392, 494], won: [262, 330, 392, 523], lost: [172, 129, 70],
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

function playTones(audio: ReturnType<typeof createAudio>, frequencies: readonly number[], duration: number, spacing: number, gain: number) {
  const { context, output } = audio
  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    const start = context.currentTime + index * spacing
    oscillator.type = duration > 0.5 ? 'triangle' : 'sine'
    oscillator.frequency.value = frequency
    oscillator.connect(envelope).connect(output)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(gain, start + 0.025)
    envelope.gain.exponentialRampToValueAtTime(0.001, start + duration)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.01)
  })
}

export function useSound(game: Game) {
  const audio = useRef<ReturnType<typeof createAudio> | null>(null)
  const [muted, setMuted] = useState(false)

  function activate() {
    try {
      if (!audio.current) {
        audio.current = createAudio()
        audio.current.output.gain.value = muted ? 0 : 0.65
        audio.current.ambient.gain.value = 0.006
      }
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
    const name = game.cue.name
    const resolution = name === 'won' || name === 'fragment'
    playTones(audio.current, phrases[name], name === 'won' ? 2.3 : resolution ? 0.8 : 0.24, resolution ? 0.12 : 0.105, resolution ? 0.06 : 0.09)
  }, [game.cue])

  useEffect(() => () => { if (audio.current) void audio.current.context.close() }, [])

  function resetAudio() {
    if (audio.current) void audio.current.context.close()
    audio.current = null
    setMuted(false)
  }

  const playCue = useCallback((phase: number) => {
    if (!audio.current) return
    const carrier = [[110, 165], [242, 196, 147], [97, 83, 61]][phase]
    if (carrier) playTones(audio.current, carrier, phase === 2 ? 0.35 : 0.7, 0.13, 0.055)
  }, [])

  return {
    muted, activate, playCue, resetAudio,
    toggleMute: () => { activate(); setMuted(value => !value) },
    listen: () => { activate(); setMuted(false) },
  }
}
