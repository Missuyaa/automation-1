# Chibi Character, POV & Project Architecture (Season 2 & Season 3)

This document records the canonical folder map, active cross-season components, static assets, and cleanup decisions across Season 2 (`S02`) and Season 3 (`S03`). Season 1, `.env`, `.venv/`, `credentials/`, and publishing scripts remain untouched.

## 1. Final Folder Map

- `src/shared/` — Components and types genuinely shared across S02 and S03:
  - `src/shared/chibi/`: [ChibiCharacters.tsx](file:///c:/first-video/src/shared/chibi/ChibiCharacters.tsx), [ChibiHair.tsx](file:///c:/first-video/src/shared/chibi/ChibiHair.tsx), [ChibiHands.tsx](file:///c:/first-video/src/shared/chibi/ChibiHands.tsx), [ContactInteraction.ts](file:///c:/first-video/src/shared/chibi/ContactInteraction.ts), [InteractionTimeline.ts](file:///c:/first-video/src/shared/chibi/InteractionTimeline.ts)
  - `src/shared/environments/`: [Environment2D.tsx](file:///c:/first-video/src/shared/environments/Environment2D.tsx)
  - `src/shared/scenes/`: [EpisodeStage.tsx](file:///c:/first-video/src/shared/scenes/EpisodeStage.tsx), [CameraRig.tsx](file:///c:/first-video/src/shared/scenes/CameraRig.tsx)
  - `src/shared/types/`: [episode.ts](file:///c:/first-video/src/shared/types/episode.ts)
- `src/s02/` — Season 2 compositions, pilot (`pilot/S02ChibiInteractionPilot.tsx`, `pilot/pilotAudioMeta.json`), and episode-specific explainers (`compositions/S02Episodes.tsx`, `pov/PovE01Visuals.tsx`–`PovE05Visuals.tsx`, `pov/PovHands.tsx`, `pov/SupportingCast.tsx`).
- `src/s03/` — Season 3 compositions, POV, and explainers (`compositions/S03Episodes.tsx`, `visuals/KitchenSinkPov.tsx`, `visuals/SurfactantExplainer.tsx`, `visuals/S03ObjectScenes.tsx`, `visuals/S03Visuals.tsx`).
- `src/animations/` — Shared motion helpers (`math.ts`).
- `content/seasons/` — Authoritative episode JSONs (`s01/`, `s02/`, `s03/`).
- `public/assets/` — Runtime static assets (`backgrounds/mgs/chibi-v1/exteriors/{front-yard,street,terrace}.svg`, `backgrounds/mgs/exteriors-v2/*.webp`, `audio/voiceover/s02e01..s03e05/`, `audio/sfx/`).
- `docs/` — Architecture, storyboards, QA reports, and `docs/references/`.
- `output/qa/<episode>/` — Per-episode QA review clips (`.mp4`) and verification stills (`.png`).

## 2. Cleanup Summary (Moved, Removed, Retained)

- **Moved to `src/shared/`**: `ChibiCharacters.tsx`, `ChibiHair.tsx`, `ChibiHands.tsx`, `ContactInteraction.ts`, `InteractionTimeline.ts`, `Environment2D.tsx`, `CameraRig.tsx`, `EpisodeStage.tsx`, and `types.ts` -> `src/shared/types/episode.ts`.
- **Moved to `src/s02/pilot/`**: `S02ChibiInteractionPilot.tsx` and `pilotAudioMeta.json` (pilot-only files moved out of `src/s02/chibi/`, and the empty `src/s02/chibi/` directory was removed).
- **Moved metadata**: `background-manifest-v2.json` and `README.txt` copied to `docs/references/exteriors-v2/`.
- **Removed**:
  - `public/assets/animations/` (empty, zero consumers).
  - `public/assets/MGS_Exterior_Background_V2/` (its 4 `.webp` files were byte-for-byte SHA-256 duplicates of `public/assets/backgrounds/mgs/exteriors-v2/`).
  - Unused `S03E02` card branch inside `src/s03/visuals/S03Visuals.tsx` (replaced by `SurfactantExplainer.tsx`).
- **Retained**:
  - `public/assets/MGS_Season2_CharacterKit/` (referenced by `scripts/s02/verify-characters.ts` and retained as canonical character reference artwork).
  - `public/assets/s02/` (archived Season 2 cutout manifest/parts retained for reference).
  - `src/s02/pov/PovBackgrounds.tsx` & `S02PovEpisodeShell.tsx` (referenced by `scripts/s02/verify-characters.ts`).
