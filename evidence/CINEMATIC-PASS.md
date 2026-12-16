# Cinematic pass

The opening now plays as a transmission inside the fictional browser. Its three subtitled beats establish 2042, introduce the developer, and show ZERO seizing the channel. Start remains available throughout. Skip reveals the final briefing and focuses Start. The transcript remains available at the player’s pace, and Replay with sound enables a locally synthesized carrier and interference cue.

The same puzzle sequence now reads as three chapters. Developer and ZERO captions respond to clue discovery. Fragment recovery gives a visible mission-complete receipt and audio cue. ZERO confronts the player after the final protocol is found, and the successful exit resolves with the developer’s final recording presented as a subtitle.

On desktop the chrome stays in view while the puzzle pane scrolls. Inspection of the first capture found a cropped chapter heading and a reward effect that washed out the puzzle. The chapter strip now stays pinned inside the desktop pane, and the reward glow is confined to the edge. The final captures show the corrected layout.

The production build and all 14 unit tests passed. Eight Playwright cases passed and four viewport-specific duplicates were skipped. The new cases cover the developer transmission, ZERO’s interruption, skipping with the clock stopped, and Start initializing the clock. Full Chrome playthroughs reached the Offline ending at 1440, 390, and 320 pixels without horizontal overflow. The desktop run kept the browser window inside the viewport.

| Scene | Desktop Chrome, 1440 × 900 | Emulated touch, 390 × 844 |
| --- | --- | --- |
| Developer transmission | [Screenshot](cinema-developer-1440.png) | [Screenshot](cinema-developer-390.png) |
| ZERO intercepts the transmission | [Screenshot](cinema-intercept-1440.png) | [Screenshot](cinema-intercept-390.png) |
| Chapter transition and fragment reward | [Screenshot](cinema-reward-1440.png) | [Screenshot](cinema-reward-390.png) |
| Offline ending | [Screenshot](cinema-offline-1440.png) | [Screenshot](cinema-offline-390.png) |
