# Player experience verification

I played the OpenCode redesign through to victory in Google Chrome before changing it. The original desktop Playwright escape case passed. That established a working baseline for comparing the interaction flow.

| Where play stalled | What changed | What to verify |
| --- | --- | --- |
| Players had to infer that the overflow icon was their way into the investigation. Start led to another large static message. | Pre-start briefing names Tools, evidence, hints, fragments, and the fictional address bar. After Start, the warning page has a direct way into Tools. Each mission updates as evidence is found and fragments are earned. | Enter through the briefing, discover History via Tools, and see the objective change after opening the archive. |
| The history table didn't communicate how its row order became a sequence. Error feedback appeared above the workspace. | Numbered slots, top-to-bottom instructions, animated movement, accessible move announcements, and feedback beside Submit sequence. | Submit the initial order, correct it using only the move buttons, then recover Fragment A. |
| A numeric offset and placeholder didn't make the cipher operation or the submission target clear. | Two-ring alphabet wheel highlights the letters being transformed. Backward and Forward change the candidate in place. A recovered rule can be reread at the wheel. Manual entry is an optional control. | Discover the recovery note, inspect and turn the wheel, reset it, and confirm that a separate submission is required. |
| The final text file left players to do the permutation and transcribe an address without a workspace. | Once the file is opened, the protocol and both fragments appear alongside a four-slot key builder with numbered character tiles, Undo, and Clear key. The builder places any completed draft in the fictional address bar. Go or Enter then attempts the exit. | Verify the workspace is absent before reading the file. Build a draft by touch and keyboard, undo a choice, and check that placing the address alone does not end the game. |
| On a phone, hints and inventory required scrolling out of the puzzle. | The sticky browser chrome gives the countdown stronger contrast, keeps earned fragments visible, and brings both Evidence and Hint within reach. | Scroll through the protocol on a phone-sized viewport and check that the timer, fragments, and evidence shortcut remain available. |

The reducer, puzzle constants, privacy model, and deadline checks are the same engine used before this pass. The completed Chrome runs at 1440, 390, and 320 pixels included the new key builder and checked for horizontal overflow and page errors. The 390- and 320-pixel runs used emulated touch. These checks exercise the interaction paths. Measuring the effect on first-time solve rates requires another human playtest.

The production build and all 14 unit tests passed. Playwright passed all six applicable production-preview checks, including touch, keyboard with reduced motion, optional hints, wrong-answer recovery, the exact-deadline race, and restart. Four cases were skipped in viewport projects where they did not apply. Chrome’s axe-core scans reported zero WCAG 2.0/2.1 A/AA violations across the briefing, timeline, cipher, and key assembly at desktop and phone widths. The phone timeline scan included the open hint.

## Production-build screenshots

| Scene | Desktop | Mobile |
| --- | --- | --- |
| Briefing | [1440 px](player-briefing-1440.png) | [390 px](player-briefing-390.png) |
| Timeline | [1440 px](player-timeline-1440.png) | [390 px](player-timeline-390.png) |
| Cipher | [1440 px](player-cipher-1440.png) | [390 px](player-cipher-390.png) |
| Key assembly | [1440 px](player-assembler-1440.png) | [390 px](player-assembler-390.png) |
