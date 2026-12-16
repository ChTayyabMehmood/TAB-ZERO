# TAB//ZERO release evidence

## Tested improvement

The initial phone layout placed the inventory and journal shortcut below the puzzle. The first 390 × 844 Chromium regression run reached stage three, scrolled to the bottom, and confirmed that the countdown stayed visible. It failed when it looked for in-view access to the recovered fragments.

The revised mobile browser chrome keeps both earned fragments and a journal shortcut visible beside the game controls. The same regression checks that both fragments and the timer remain in view after scrolling, taps the shortcut, verifies the protocol clue in the visible journal, and checks that the document has no horizontal overflow.

The regression is in `tests/escape.spec.ts` under “keeps recovered inventory and journal access in view on a scrolled phone.”

## Build and browser results

| Check | Result |
| --- | --- |
| `npm run build` | TypeScript and Vite production build passed |
| `npm test` | 14 Vitest tests passed |
| `npm run test:e2e` | 6 Playwright tests passed against the production preview. Four cases were skipped on viewports where they did not apply. |
| Public deployment | The same 6 cases passed on Vercel in fresh contexts without signing in. Production JS and CSS matched the local build, and requests for the private and internal specification files returned 404. |
| Automated accessibility | axe-core reported zero WCAG 2.0/2.1 A/AA violations on the opening, game menu, and recovered History screen at 1440, 390, and 320 pixels. |

The Playwright runs completed full mouse, touch, and keyboard playthroughs. They also exercised all three hints, decoder reset, wrong answers, both endings, restart, muting, reduced motion, a five-minute clock gap, and the exact deadline race. No unexpected network requests or console errors occurred in the full playthroughs.

## Production screenshots

- [Desktop opening, 1440 × 900](desktop-opening.png)
- [Desktop history archive, 1440 × 900](desktop-history.png)
- [Mobile opening, 390 × 844](mobile-opening.png)
- [Mobile history with pinned session controls, 390 × 844](mobile-history.png)
