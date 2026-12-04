# Christmas filming states implementation plan

> **For agentic workers:** Use inline execution with the test-driven checkpoints below. Preserve the existing particle system and the user's approved interactions.

**Goal:** Add calm, low-error filming gestures and a visible two-hand heart finale.
**Architecture:** Append a primary gesture tracker to gestures.js; add FLOAT interpolation and a small visual overlay in index.html. Keep photos, recording, and the existing short light sweep.
**Tech stack:** Three.js 0.160, MediaPipe Hands, plain JavaScript, Node tests, Playwright.
**Spec:** User brief in this chat dated 2026-12-04.

## Global constraints
- No particle-system rewrite or new dependencies, no new UI buttons.
- Initial scene SCATTER; fist TREE; steady palm FLOAT; fast horizontal wave SCATTER; two-hand heart HEART.
- Clear fist has priority. Heart holds 2500 ms, returns to TREE, and does not repeat while held.
- Warm gold with restrained red; continuous faint snow; mobile particle counts below the current defaults.

## Task 1 — gesture state recognition
Files: gestures.js; tests/filming-fixtures.cjs; tests/filming-gestures.test.cjs.
Interface: new FilmingGestureTracker().update(landmarks, now) => {name, progress, action}.
- [x] Write fixtures and failing tests for steady fist/palm, horizontal versus vertical/small motion, two-hand heart, priority, hold and low-frame-rate input.
- [x] Run `node --test tests/filming-gestures.test.cjs` and confirm missing behaviors fail.
- [x] Implement stable-time gates, horizontal swipe displacement/direction, heart geometry and cooldown.
- [x] Run the same tests and existing gesture/photo tests.

## Task 2 — preserve particles, add filming visuals
Files: index.html; filming-visuals.js; interaction.js; existing integration tests.
Interface: createFilmingVisuals(THREE, scene, mainGroup, config) => {update(dt, time, mode), triggerHeart(time), dispose()}.
- [x] Test scene starts scattered; palm keeps a compact outline; the heart remains visible for 2.5 seconds then ends.
- [x] Add FLOAT target derived from posTree, keep TREE/SCATTER positions, soften speed and pulse parameters.
- [x] Add a warm moving bead ribbon, broken light points in SCATTER, and a red/gold billboard heart.
- [x] Keep low-opacity snow active in every scene; limit mobile particles and recognition FPS.
- [x] Update existing guide cards/recorded guides to the four filming gestures without new buttons.

## Task 3 — integrated verification and release
- [x] Run `node --test tests/*.test.cjs` and syntax/diff checks.
- [x] In desktop and mobile emulation, feed scatter→fist→palm→wave→heart and verify actual modes, particle bounds, snow, heart lifetime and screenshots.
- [x] Verify mobile photos, touch controls and recording still work; label simulated hand validation accurately.
- [ ] Review the focused diff, commit and push; wait for Pages and compare deployed resources.
