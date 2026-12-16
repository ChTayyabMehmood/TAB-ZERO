# TAB//ZERO functional handover

The deployed baseline is available at [TAB//ZERO](https://tab-zero-bulcathon-2026.vercel.app/). The redesign can change layout, typography, assets, and transitions through the existing React views and styles. Preserve the controls and the action contract below.

| File | Responsibility |
| --- | --- |
| `src/game/puzzles.ts` | Locked puzzle data, developer notes, optional hints, token shifting and key permutation. |
| `src/game/reducer.ts` | Authoritative `Game` state, typed `GameAction` dispatch, five-minute deadline, tool access, clue discovery, answer validation, scoring, feedback, and terminal states. |
| `src/App.tsx` | Owns the reducer, stamps actions with `Date.now()`, and ticks on an interval, focus, and visibility changes. Renders browser chrome, panel navigation, inventory, hints, ZERO dialogue, and endings. |
| `src/BrowserPages.tsx` | Browser tools and local puzzle inputs. Reorder state, decoder preview, and typed identity stay local. Panels keep those drafts mounted while the player consults other tools. |
| `src/audio.ts` and `src/styles.css` | Synthesized audio, mute, visual progression, responsive layout, focus and reduced motion. |

## Gameplay contract

- A run starts with the explicit `start` action. The reducer assigns an absolute deadline. Each action carries a fresh timestamp, and any action received at or after the deadline loses before it can validate. Rendering a countdown can never decide victory or reset the deadline.
- Render the active tool from `game.activePanel` and expose tools according to `panels[panel].level` and `game.level`. The reducer guards direct address navigation as well. Keep future evidence out of the rendered DOM before its stage unlocks.
- Dispatch `discover` when the player opens a clue from its owning tool. The journal reads `game.discoveredClues`. Hints are separate in `game.revealedHints` and count once per stage.
- History submits the ordered digit array with `history`. Cookies submits the token with `identity` after an explicit player action. Decoder shifts change the preview only. The fictional address form dispatches `address` without navigating the real browser. The reducer derives the exit key from `fragmentA` and `fragmentB`.
- Render `game.feedback` and `game.dialogue` without blocking input. Keep the clock visible, the address form usable by Enter and touch, menu Escape and focus behavior, and button-based reordering.
- `won` and `lost` are terminal. The ending renders from reducer state, and Restart returns to a new intro. The workspace unmounts on either ending so local answers, drafts, and menu state reset.

## Verification and release

Run `npm ci`, `npm test`, `npm run build`, and `npm run test:e2e`. The browser suite uses a production preview. Set `PLAYWRIGHT_BASE_URL` to run it against a deployment. See [QA evidence](evidence/QA.md) for observed results.

Before deploying, publish only `dist/` or use the Vercel build configuration. Keep local team guides and judge materials outside Git, source archives, and deployment inputs.
