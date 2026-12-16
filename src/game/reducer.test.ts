import { describe, expect, it } from 'vitest'
import { historyFragment, reconstructKey, shiftToken } from './puzzles'
import { GAME_DURATION, initialGame, reduceGame, remainingTime, type Game, type GameAction } from './reducer'

const start = 1000
const deadline = start + GAME_DURATION
const order = ['3', '1', '4', '2']
const apply = (game: Game, action: GameAction, now = start) => reduceGame(game, { ...action, now })
const play = () => apply(initialGame(), { type: 'start' })
function recoverHistory(game = play()) {
  return apply(apply(game, { type: 'open', panel: 'history' }), { type: 'discover', clue: 'archive' })
}
function recoverCookie() {
  const stageTwo = apply(recoverHistory(), { type: 'history', order })
  return apply(apply(stageTwo, { type: 'open', panel: 'cookies' }), { type: 'discover', clue: 'cookie' })
}
function stageThree() {
  return apply(recoverCookie(), { type: 'identity', token: 'K7R2' })
}
const address = { type: 'address', value: 'zero://escape/RK27' } as const

describe('puzzle rules', () => {
  it('sorts the recovered records to the correct history fragment', () => {
    expect(historyFragment).toBe('3142')
  })
  it('shifts uppercase letters in both directions and leaves digits unchanged', () => {
    expect(shiftToken('L7S2', -1)).toBe('K7R2')
    expect(shiftToken('A9Z', -1)).toBe('Z9Y')
    expect(shiftToken('A9Z', 1)).toBe('B9A')
  })
  it('uses one-based positions and validates the permutation', () => {
    expect(reconstructKey('2413', 'ABCD')).toBe('BDAC')
    expect(reconstructKey('3142', 'K7R2')).toBe('RK27')
    for (const malformed of ['0142', '3112', '5142', '314', 'x142', '']) {
      expect(reconstructKey(malformed, 'K7R2')).toBeNull()
    }
  })
})

describe('authoritative game state', () => {
  it('keeps the clock idle on close, starts at 300 seconds and rejects duplicate starts', () => {
    const idle = apply(initialGame(), { type: 'close' }, start + 500)
    expect(idle.deadline).toBeNull()
    expect(remainingTime(idle)).toBe(GAME_DURATION)
    expect(play().deadline).toBe(deadline)
    expect(apply(play(), { type: 'start' }, start + 3000).deadline).toBe(deadline)
  })
  it('counts a gap between ticks and keeps the same deadline after progression', () => {
    const later = apply(recoverHistory(), { type: 'history', order }, start + 95_000)
    expect(later.level).toBe(2)
    expect(remainingTime(later)).toBe(205_000)
    expect(later.deadline).toBe(deadline)
  })
  it('issues each threshold warning once and keeps the last active warning', () => {
    const sixty = apply(play(), { type: 'tick' }, deadline - 60_000)
    expect(sixty.warning).toBe(60)
    expect(apply(sixty, { type: 'tick' }, deadline - 59_000).dialogue).toBe(sixty.dialogue)
    expect(apply(sixty, { type: 'tick' }, deadline - 30_000).warning).toBe(30)
    expect(apply(sixty, { type: 'tick' }, deadline - 10_000).warning).toBe(10)
  })
  it('guards locked pages, clues, answers and the exit even via direct actions', () => {
    const game = play()
    for (const panel of ['cookies', 'bookmarks', 'downloads'] as const) {
      expect(apply(game, { type: 'open', panel }).activePanel).toBe('home')
      expect(apply(game, { type: 'address', value: `zero://${panel}` }).activePanel).toBe('home')
    }
    expect(apply(game, { type: 'discover', clue: 'cookie' }).discoveredClues).toEqual([])
    expect(apply(game, { type: 'history', order }).fragmentA).toBeNull()
    expect(apply(game, { type: 'identity', token: 'K7R2' }).fragmentB).toBeNull()
    expect(apply(game, address).status).toBe('playing')
    expect(apply({ ...stageThree(), fragmentA: null }, address).status).toBe('playing')
    expect(apply({ ...stageThree(), fragmentB: null }, address).status).toBe('playing')
  })
  it('retains clues and earned fragments through wrong answers and counts hints once per stage', () => {
    const hint = apply(apply(recoverHistory(), { type: 'hint' }), { type: 'hint' })
    const badOrder = apply(hint, { type: 'history', order: [...order, '2'] })
    expect(badOrder.wrongAttempts).toBe(1)
    expect(badOrder.revealedHints).toEqual([1])
    expect(badOrder.discoveredClues).toEqual(['archive'])
    expect(badOrder.deadline).toBe(deadline)
    const badToken = apply(recoverCookie(), { type: 'identity', token: 'L7S2' })
    expect(badToken.fragmentA).toBe('3142')
    expect(badToken.fragmentB).toBeNull()
    expect(badToken.wrongAttempts).toBe(1)
    const badAddress = apply(stageThree(), { type: 'address', value: 'zero://escape/XXXX' })
    expect([badAddress.fragmentA, badAddress.fragmentB]).toEqual(['3142', 'K7R2'])
    expect(badAddress.wrongAttempts).toBe(1)
  })
  it('leaves preview independent of the reducer and requires an explicit identity submission', () => {
    const game = recoverCookie()
    expect(shiftToken('L7S2', -1)).toBe('K7R2')
    expect(game.level).toBe(2)
    expect(game.fragmentB).toBeNull()
    expect(apply(game, { type: 'identity', token: 'K7R2' }).fragmentB).toBe('K7R2')
  })
  it('wins at one millisecond before the deadline and freezes time', () => {
    const won = apply(stageThree(), address, deadline - 1)
    expect(won.status).toBe('won')
    expect(remainingTime(won)).toBe(1)
    expect(apply(won, { type: 'tick' }, deadline + 1)).toBe(won)
  })
  it.each([0, 1])('loses at the deadline plus %i ms even without a prior tick', offset => {
    const lost = apply(stageThree(), address, deadline + offset)
    expect(lost.status).toBe('lost')
    expect(remainingTime(lost)).toBe(0)
    expect(apply(lost, address, start)).toBe(lost)
  })
  it('checks lateness for history, hints, and navigation as well as for the exit', () => {
    const game = recoverHistory()
    for (const action of [{ type: 'history', order }, { type: 'hint' }, { type: 'open', panel: 'journal' }] as GameAction[]) {
      expect(apply(game, action, deadline).status).toBe('lost')
    }
  })
  it('restarts both outcomes with a clean state and new deadline', () => {
    const game = apply(stageThree(), { type: 'hint' }, deadline - 100)
    for (const end of [apply(game, address, deadline - 1), apply(game, { type: 'tick' }, deadline)]) {
      const clean = apply(end, { type: 'restart' }, deadline + 3000)
      expect(clean).toEqual(initialGame())
      expect(apply(clean, { type: 'start' }, deadline + 3000).deadline).toBe(deadline + 303_000)
    }
  })
})
