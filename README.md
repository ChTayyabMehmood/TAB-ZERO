# TAB//ZERO

**The Last Connection** is a five-minute browser escape room made for BULCATHON 2026. It’s 2042. ZERO was built to protect the connection, and you’re the last active session.

## Play

[Open the public game](https://tab-zero-bulcathon-2026.vercel.app/)

Choose **Start · Attempt to disconnect** to start one five-minute session. **Tools** opens the fictional browser’s investigation pages as you progress. The evidence journal keeps recovered clues, and the inventory keeps both fragments available. Submit with **Enter** or the visible buttons. Use the arrow buttons to reorder records, turn the decoder with **Backward** or **Forward**, and assemble the key by selecting numbered identity tiles. Press **Escape** to dismiss the browser menu, and use the speaker icon to mute.

The opening transmission introduces Mara Venn, maintenance operator 017, and ZERO's override. Once the session starts, the browser becomes a dark investigation workspace: an interactive New Tab console lists every investigation tool (History, Cookies, Bookmarks, Downloads, Evidence journal) with live progress and one-tap access, Mara's messages carry her amber portrait while ZERO's override notices use a vermilion mark, and evidence objects, fragments and puzzle stages share one cinematic art direction across desktop and mobile. Victory opens onto the offline horizon; timeout remains inside ZERO's retained-session log.

All browser data and addresses belong to the game. Reloading the actual page starts a new session.

## Run locally

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts a production preview and uses installed Google Chrome on Linux when available. To check the deployed game in fresh browser contexts:

```sh
PLAYWRIGHT_BASE_URL=https://your-deployment.vercel.app npm run test:e2e
```

## Implementation

React, TypeScript and Vite deliver a static site. The reducer owns puzzle validation and checks the absolute deadline before processing gameplay actions. The current stage controls which tools and evidence the player can access. Lucide provides the UI icons, Motion animates the endings, and CSS handles the rest of the visual progression and reduced motion. Original assets include the AI-generated cinematic character portraits of Mara Venn (`public/assets/mara-venn.webp`) and ZERO (`public/assets/zero.webp`) supplied by the team, ZERO’s icon, the offline horizon artwork (`public/art/open-water.svg`) and the synthesized Web Audio cues. Typography uses local system fonts. The active workspace is styled by `src/story.css` and `src/workspace.css`; the investigation console lives in `src/HomeConsole.tsx`. The game runs without a backend, trackers or third-party assets.

## Deployment

Vercel serves the Vite production build from `dist/`. For another static host, run `npm ci && npm run build` and publish the contents of `dist/`.

The opening transmission is skippable and explains the escape in four plain steps; the active game shows a chapter mission line, a New Tab console with one-tap tools, and context-aware instructions after every clue. Screenshots: [opening — Mara](evidence/final-opening-mara-1440.png), [opening — ZERO](evidence/final-opening-zero-1440.png), [opening — Start](evidence/final-opening-start-1440.png), [console](evidence/final-console-1440.png), [history](evidence/final-history-1440.png), [cookies](evidence/final-cookies-1440.png), [downloads](evidence/final-downloads-1440.png), [offline](evidence/final-offline-1440.png), [connected](evidence/final-connected-1440.png), [mobile opening](evidence/final-opening-mara-390.png), [mobile console](evidence/final-console-390.png).

See [release evidence](evidence/QA.md) for the mobile regression and verification details, [thriller direction](evidence/THRILLER-DIRECTION.md) for the cinematic scenes, [player experience verification](evidence/PLAYER-EXPERIENCE.md) for the puzzle interaction changes, and [the handover guide](HANDOVER.md) for component responsibilities and the game-state contract. Workspace screenshots: [console 1440](evidence/workspace-console-1440.png), [history](evidence/workspace-history-1440.png), [cookies](evidence/workspace-cookies-1440.png), [downloads](evidence/workspace-downloads-1440.png), [console mobile](evidence/workspace-console-390.png).
