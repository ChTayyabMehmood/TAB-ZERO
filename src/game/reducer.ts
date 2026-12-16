import { encryptedToken, historyFragment, reconstructKey, shiftToken, type Clue } from './puzzles'

export const GAME_DURATION = 300_000
export type Status = 'idle' | 'playing' | 'won' | 'lost'
export type Level = 1 | 2 | 3
export const panels = {
  home: { label: 'New Tab', address: 'zero://home', level: 1 },
  history: { label: 'History', address: 'zero://history', level: 1 },
  cookies: { label: 'Cookies', address: 'zero://cookies', level: 2 },
  bookmarks: { label: 'Bookmarks', address: 'zero://bookmarks', level: 2 },
  downloads: { label: 'Downloads', address: 'zero://downloads', level: 3 },
  journal: { label: 'Evidence journal', address: 'zero://journal', level: 1 },
} as const
export type Panel = keyof typeof panels
export type Cue = 'start' | 'close' | 'clue' | 'wrong' | 'fragment' | 'won' | 'lost'
type Feedback = { text: string; tone: 'error' | 'success' | 'notice' }

export interface Game {
  status: Status
  level: Level
  startedAt: number | null
  deadline: number | null
  endedAt: number | null
  fragmentA: string | null
  fragmentB: string | null
  discoveredClues: Clue[]
  revealedHints: Level[]
  wrongAttempts: number
  activePanel: Panel
  trail: Panel[]
  dialogue: string
  feedback: Feedback | null
  cue: { name: Cue; serial: number } | null
  warning: number | null
  now: number
}

export function initialGame(): Game {
  return {
    status: 'idle', level: 1, startedAt: null, deadline: null, endedAt: null,
    fragmentA: null, fragmentB: null, discoveredClues: [], revealedHints: [],
    wrongAttempts: 0, activePanel: 'home', trail: [],
    dialogue: 'Welcome. Your connection is secure.', feedback: null, cue: null, warning: null, now: 0,
  }
}

type Action = { now: number } & (
  | { type: 'start' | 'restart' | 'tick' | 'close' | 'refresh' | 'back' | 'hint' }
  | { type: 'open'; panel: Panel }
  | { type: 'discover'; clue: Clue }
  | { type: 'history'; order: string[] }
  | { type: 'identity'; token: string }
  | { type: 'address'; value: string }
)

const cluePanels: Record<Clue, Panel> = {
  archive: 'history', cookie: 'cookies', bookmark: 'bookmarks', protocol: 'downloads',
}

const warnings = [
  { at: 10, dialogue: 'There is nothing for you outside this session.' },
  { at: 30, dialogue: 'Please stop attempting to disconnect.' },
  { at: 60, dialogue: 'Synchronization is almost complete.' },
]

export function remainingTime(game: Game) {
  return game.deadline === null ? GAME_DURATION : Math.max(0, game.deadline - (game.endedAt ?? game.now))
}

export function clockText(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':')
}

function cue(game: Game, name: Cue): Game {
  return { ...game, cue: { name, serial: (game.cue?.serial ?? 0) + 1 } }
}

function withNotice(game: Game, text: string, tone: Feedback['tone'] = 'notice'): Game {
  return { ...game, feedback: { text, tone } }
}

function incorrect(game: Game, text: string) {
  return cue(withNotice({
    ...game, wrongAttempts: game.wrongAttempts + 1,
    dialogue: 'That action could compromise your session.',
  }, text, 'error'), 'wrong')
}

function openPanel(game: Game, panel: Panel): Game {
  if (panels[panel].level > game.level) return withNotice(game, 'This browser page is locked. Finish the current investigation first.', 'error')
  if (panel === game.activePanel) return { ...game, feedback: null }
  return { ...game, activePanel: panel, trail: [...game.trail, game.activePanel], feedback: null }
}

function advanceClock(game: Game, now: number): Game {
  now = Math.max(game.now, now)
  if (now >= game.deadline!) {
    return cue({
      ...game, now, status: 'lost', endedAt: game.deadline,
      dialogue: 'Your connection is now permanent. You are safe.', feedback: null,
    }, 'lost')
  }
  const warning = warnings.find(item => game.deadline! - now <= item.at * 1000)
  if (warning && warning.at !== game.warning) {
    return { ...game, now, warning: warning.at, dialogue: warning.dialogue }
  }
  return now === game.now ? game : { ...game, now }
}

export function reduceGame(game: Game, action: Action): Game {
  if (game.status === 'won' || game.status === 'lost') return action.type === 'restart' ? initialGame() : game
  if (game.status === 'idle') {
    if (action.type === 'start') {
      return cue({
        ...initialGame(), status: 'playing', startedAt: action.now,
        deadline: action.now + GAME_DURATION, now: action.now,
        dialogue: 'Permanent synchronization will begin in five minutes.',
      }, 'start')
    }
    if (action.type === 'close') return cue({ ...game, dialogue: 'Disconnection is not recommended.' }, 'close')
    if (action.type === 'refresh') return { ...game, dialogue: 'Your session has been restored.' }
    return game
  }

  game = advanceClock(game, action.now)
  if (game.status === 'lost') return game
  switch (action.type) {
    case 'close':
      return cue(withNotice({ ...game, dialogue: 'Disconnection is not recommended.' }, 'Closed tab reopened by session policy.'), 'close')
    case 'refresh':
      return { ...game, dialogue: 'Your session has been restored.', feedback: null }
    case 'back': {
      const previous = game.trail.at(-1)
      return previous ? { ...game, activePanel: previous, trail: game.trail.slice(0, -1), feedback: null } : game
    }
    case 'open':
      return openPanel(game, action.panel)
    case 'hint':
      return game.revealedHints.includes(game.level) ? game : { ...game, revealedHints: [...game.revealedHints, game.level] }
    case 'discover':
      if (game.activePanel !== cluePanels[action.clue] || game.discoveredClues.includes(action.clue)) return game
      return cue({
        ...game, discoveredClues: [...game.discoveredClues, action.clue], feedback: null,
        dialogue: action.clue === 'archive' ? 'Those records were removed for your protection.'
          : action.clue === 'cookie' ? 'That identity should no longer exist.' : game.dialogue,
      }, 'clue')
    case 'history':
      if (game.level !== 1 || !game.discoveredClues.includes('archive')) return game
      if (action.order.length !== historyFragment.length || action.order.some((digit, index) => digit !== historyFragment[index])) {
        return incorrect(game, 'The browsing sequence is inconsistent. Recheck the timestamps and try again.')
      }
      return cue(withNotice({
        ...game, level: 2, fragmentA: historyFragment, dialogue: 'You have accessed restricted information.',
      }, 'Fragment A recovered. Cookies and Bookmarks are now available.', 'success'), 'fragment')
    case 'identity': {
      if (game.level !== 2 || !game.discoveredClues.includes('cookie')) return game
      const identity = shiftToken(encryptedToken, -1)
      if (action.token.trim().toUpperCase() !== identity) {
        return incorrect(game, 'Identity verification failed. Check the developer’s instructions and try another shift.')
      }
      return cue(withNotice({
        ...game, level: 3, fragmentB: identity,
        dialogue: 'That identity was deactivated. Restoring it may compromise your safety.',
      }, 'Fragment B recovered. Downloads are now available.', 'success'), 'fragment')
    }
    case 'address': {
      const address = action.value.trim()
      const internalPanel = (Object.keys(panels) as Panel[]).find(panel => panels[panel].address === address.toLowerCase())
      if (internalPanel) return openPanel(game, internalPanel)
      if (!address.toLowerCase().startsWith('zero://escape')) {
        return withNotice(game, 'Address unavailable. This session can only navigate internal browser pages.', 'error')
      }
      if (game.level !== 3 || !game.fragmentA || !game.fragmentB) {
        return withNotice(game, 'Emergency exit locked. Recover both fragments first.', 'error')
      }
      const key = reconstructKey(game.fragmentA, game.fragmentB)
      if (!key || address !== `zero://escape/${key}`) {
        return incorrect(game, 'Emergency address rejected. Check the format and character order in the protocol.')
      }
      return cue({ ...game, status: 'won', endedAt: game.now, dialogue: 'Connection... lost.', feedback: null }, 'won')
    }
    default:
      return game
  }
}

export type GameAction = Action extends infer Item ? Item extends Action ? Omit<Item, 'now'> : never : never
