export const records = [
  { path: '/identity', time: '10:42', digit: '2' },
  { path: '/backup', time: '10:10', digit: '3' },
  { path: '/protocol', time: '10:31', digit: '4' },
  { path: '/research', time: '10:20', digit: '1' },
] as const

export const historyFragment = [...records].sort((a, b) => a.time.localeCompare(b.time))
  .map(record => record.digit).join('')
export const encryptedToken = 'L7S2'

export function shiftToken(token: string, shift: number) {
  return token.replace(/[A-Z]/g, letter =>
    String.fromCharCode(65 + ((letter.charCodeAt(0) - 65 + shift) % 26 + 26) % 26),
  )
}

export function reconstructKey(sequence: string, identity: string) {
  const positions = [...sequence].map(Number)
  if (!/^[1-9]+$/.test(sequence) || positions.length !== identity.length ||
      new Set(positions).size !== positions.length || positions.some(position => position > identity.length)) {
    return null
  }
  return positions.map(position => identity[position - 1]).join('')
}

export const clues = {
  archive: {
    title: 'Recovered browsing records',
    note: 'Follow my footsteps in the order I took them.',
  },
  cookie: {
    title: 'developer_token',
    note: encryptedToken,
  },
  bookmark: {
    title: 'Developer recovery note',
    note: 'I shifted every letter one position forward in the alphabet before storing my identity. Numbers remain unchanged.',
  },
  protocol: {
    title: 'emergency_protocol.txt',
    note: 'Number the identity characters from left to right, starting at 1. Read those characters in the order specified by the recovered history sequence.',
    example: 'Example: Identity ABCD and sequence 2413 produce BDAC.',
    format: 'Enter the reconstructed key using the address format: zero://escape/KEY',
  },
} as const

export type Clue = keyof typeof clues

export const levels = {
  1: {
    title: 'The Deleted Trail',
    objective: 'Recover the developer’s browsing sequence.',
    hint: "Deleted doesn't mean forgotten. Follow the developer's footsteps through time.",
  },
  2: {
    title: 'The Stolen Identity',
    objective: 'Recover the developer’s original identity token.',
    hint: 'The developer left more than browsing history. Check what they saved.',
  },
  3: {
    title: 'The Final Disconnect',
    objective: 'Find the emergency protocol, then use the address bar.',
    hint: 'One fragment tells you what to read. The other tells you in which order.',
  },
} as const
