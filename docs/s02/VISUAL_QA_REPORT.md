# Season 2 Visual QA & Regression Report

Generated: 2026-12-11
Resolution / FPS: `1080×1920`, `30 FPS`
Validation Commands: `npm.cmd run lint` (`eslint src && tsc`), `npx.cmd remotion compositions`

---

## Visual QA Summary Matrix

| Episode | Scene / Frame | Narrative Requirement | Expected Physical Action | Actual Rendered Action | Hair & Color Status | Character Identity | Interaction / Contact Status | Audio & Caption Sync | Screenshot Evidence | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **S02E01** | `00:00–00:22` (`S02-ChibiInteractionPilot` integration) | Record voice, play recording, hand phone to Rara, Rara replies, catchphrase | Sitting on sofa, `REC` + waveform, handover, close-up playback (silent characters), pointing catchphrase | Matches `S02-ChibiInteractionPilot` (`f040`, `f390`, `f595`) | PASS (unique `useId()` gradients + solid fallback) | Lalisya + Rara | PASS (`phoneGrip` foreground/background occlusion + handoff) | PASS (ArboTTS Nina + filtered `lalisya-recording-phone.wav`) | `output/s02/character-tests/phase3-f040.png`, `phase3-f390.png`, `phase3-f595.png` | **PASS** |
| **S02E01** | `s02e01-s3` (`f720`) | Covering-ears experiment | Both Lalisya and Rara cover both ears | Both raise both `coverEar` hands to ears on sofa | PASS | Lalisya + Rara | PASS | PASS (`6.85s` speech) | `output/s02/character-tests/qa-e01-f720.png` | **PASS** |
| **S02E01** | `s02e01-s5` (`f1351`, `00:45:01`) | Air vs bone conduction explanation | Lalisya speaks while holding smartphone | Solid brown wavy bob fill, mouth open, `phoneGrip` | PASS (no transparent hair) | Lalisya | PASS | PASS (`12.47s` speech) | `output/s02/character-tests/qa-e01-f1351.png` | **PASS** |
| **S02E02** | `s02e02-s1-permission` (`f045`) | Scene A: Bimo asks permission | Bimo faces Lalisya and asks; Lalisya agrees | Both stand facing each other, Bimo speaking (`mouthOpen > 0`) | PASS | Lalisya + Bimo | PASS | PASS (`3.11s` speech) | `output/s02/character-tests/qa-e02-perm.png` | **PASS** |
| **S02E02** | `s02e02-s1` (`f120` approach, `f140` contact) | Scene B & C: Tickling contact then reaction | Bimo's fingertips reach Lalisya's forearm; Lalisya reacts after contact | `f120` shows approach with relaxed Lalisya; `f140` shows `tickleTouch` fingertip contact on forearm + raised-hand laugh | PASS | Lalisya + Bimo | PASS (`computeContactWristTarget`) | PASS (`4.88s` speech) | `output/s02/character-tests/qa-e02-tickle-approach.png`, `qa-e02-tickle.png` | **PASS** |
| **S02E02** | `s02e02-s2` (`f310`) | Scene D: Self-tickling | Lalisya repeats gentle touch on own forearm, confused | Lalisya's right `tickleTouch` contacts left forearm with confused expression | PASS | Lalisya + Bimo | PASS | PASS (`4.06s` speech) | `output/s02/character-tests/qa-e02-self.png` | **PASS** |
| **S02E03** | `s02e03-s2` (`f300`) | Lalisya closes one eye holding card | Hold `blind-spot-card` (`+` & dot), close left eye | `closeOneEye="left"` active, `objectGrip` holding card, Rara pointing | PASS | Lalisya + Rara | PASS | PASS (`4.36s` speech) | `output/s02/character-tests/qa-e03-eye.png` | **PASS** |
| **S02E03** | `s02e03-s3` (`f560`) | Full-screen blind-spot test | Stationary `+` (left) & red dot (right) without hiding dot | Stationary `+` and red dot visible throughout | N/A (Science card) | N/A | PASS | PASS (`9.78s` speech) | `output/s02/character-tests/e03-check.png` | **PASS** |
| **S02E04** | `s02e04-s1` (`f060`) | Drink water & Bimo hands mint | Lalisya drinks from glass; Bimo hands mint candy | `cold-glass` aligned to mouth with `objectGrip`; Bimo `pinch` holding mint | PASS | Lalisya + Bimo | PASS | PASS (`7.65s` speech) | `output/s02/character-tests/qa-e04-drink.png` | **PASS** |
| **S02E05** | `s02e05-s1` (`f060`) & `s02e05-s6` (`f1500`) | Color experiment prep & 4-cast finale | Rara & Dito prepare color card; all 4 wave in finale | `color-card` held by Rara, Dito pointing, Lalisya surprised; all 4 waving in `e05-check.png` | PASS | Lalisya, Rara, Dito, Bimo | PASS | PASS (`6.89s` & `7.73s`) | `output/s02/character-tests/qa-e05-open.png`, `e05-check.png` | **PASS** |

---

## Fixes Verified in This Pass
1. **SVG Hair Gradient Collisions**: Added React `useId()` unique gradient IDs + explicit solid base color fallback paths in `src/s02/chibi/ChibiHair.tsx`. Verified `S02E01` frame `1351` (`00:45:01`) renders solid brown hair with zero transparency.
2. **Coordinated Contact-Based Tickling**: Added `src/s02/chibi/ContactInteraction.ts` (`computeContactWristTarget`, `evaluateContactPhase`) and split `S02E02` into Permission (`s02e02-s1-permission`) → Approach & Forearm Contact (`s02e02-s1`) → Post-Contact Reaction → Self-Tickling (`s02e02-s2`).
3. **Covering Ears & One-Eye Closing**: Fixed `coverEars` pose priority for seated sofa scenes in `EpisodeStage.tsx`, and added `closeOneEye` to `ChibiFace` for `S02E03`.
4. **Camera Framing**: Updated `CameraRig.tsx` (`transformOrigin: "540px 1240px"`) for medium (`1.24–1.28x`) and close-up (`1.52–1.82x`) framing to eliminate excessive empty wall space.
