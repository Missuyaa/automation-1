# 1:1 3D Code Replication Prompt — *Why Perfect Railroads Don't Work*

> **Reference analyzed:** `docs/Why Perfect Railroads Don't Work.mp4` (9:16 vertical, 1080 × 1920, 30 fps, ~64s)  
> **Goal:** Recreate this exact visual style, storytelling cadence, camera direction, and character-in-3D-world pipeline purely in **Three.js + Remotion 3D code** (no external AI video generation).

---

## 1. Visual & Technical DNA of the Reference

| Layer | Exact Specification Observed in Reference |
|---|---|
| **Format & Canvas** | 1080 × 1920 (9:16 vertical), 30 fps, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PerspectiveCamera` (FOV 42°–50°). |
| **World Lighting & Sky** | Warm golden-hour / canyon-sunset lighting: `DirectionalLight` (warm `#FFF7ED`, intensity ~2.4, soft shadows) + `HemisphereLight` (sky `#FDE68A` / `#7DD3FC`, ground `#B45309` / `#14532D`) + linear `THREE.Fog` matching the warm horizon. |
| **3D Environment Style** | Stylized low-poly / cel-friendly 3D geometry with crisp silhouette edges, warm terracotta/emerald/wood palettes, rich depth layers (foreground prop → midground hero + ground markings → distant canyon/bridge/stadium/trees). |
| **Character Architecture (2D-in-3D)** | **Big round white head (~1/3 of standing height)** with a thick dark outline (`BackSide` scaled ~1.06), slightly flattened/2D-billboard-like face plane, **oversized expressive eyes** (white sclera, dark outline, movable pupils + specular dots), **thick expressive eyebrows**, **rosy cheeks**, and **animated mouths** (open O, toothy grin, smirk, frown). **Volumetric tapered stick limbs** with rounded elbow/knee joints, **distinctive torso vest/shirt** + collar/stripe + **signature hat/cap**, and **ground contact shadow** directly beneath the feet. |
| **Emote & FX Props** | Comic visual cues directly in 3D/HUD: purple-tinted angry face + white puff steam clouds (`0:17–0:19`), sweat drop (`0:29`), glowing thermal heat-tint on expanding metal (`0:38–0:57`), physical measurement inserts (caliper, thermometer, calendar at `0:36–0:44`), and explosion/smoke particles (`1:00–1:04`). |
| **Captions** | Centered lower-middle (`bottom: ~280–340px`, clear of Shorts right-side buttons & bottom title). 1–3 words per chunk, bold heavy sans-serif (`900`), crisp white `#FFFFFF` (active word highlighted `#FACC15`), thick black stroke (`3px #000000`, `paintOrder: stroke fill`) + drop shadow. |

---

## 2. Frame-by-Frame Scene & Direction Breakdown

| Time | Shot Type & Camera Move | Subject Action & Staging | Script / Narrative Beat |
|---|---|---|---|
| **0:00–0:03** | Low 3/4 track-level shot, slow dolly/pan right | Engineer hunched sawing a rail gap while an oncoming locomotive approaches in deep background. | **In-media-res hook:** show the weird action + danger immediately before explaining. |
| **0:03–0:11** | Rapid wide aerials → canyon plunge → grand station dolly-in | Two companies racing across a bottomless canyon; tycoon in top hat standing by gold money bags. | **Stakes & premise:** establish scale, geography, and the winner-takes-all prize in 8s. |
| **0:11–0:21** | Medium beam shot → low track close-up → 2-shot confrontation | Young engineer vs. boss inspecting a finger-wide rail gap; boss's face turns purple with steam puffs. | **Conflict & character contrast:** close-up on the tiny physical clue (gap) + exaggerated comic reaction. |
| **0:21–0:35** | Parallel company montage → train interior → newspaper pop-in | Rival lays smooth rails and glides silently; hero's train goes *clickety-clack*; newspaper headline spins in. | **False victory / setback:** rival looks "perfect", hero looks foolish. |
| **0:35–0:47** | Macro prop insert (thermometer + calendar + caliper) → 2-shot | Summer heat rises; May → July; rails glow thermal yellow-pink; coin → sheet of paper fits gap. | **Mechanism reveal (the clue):** macro close-up on physical measurement proving why the gap shrinks. |
| **0:48–0:58** | Wide bridge → low rail close-up → hero reaction | Rival's "perfect" rails groan & glow hot; hero's gaps close seamlessly rail-to-rail. | **Converging timelines:** cross-cut between both tracks as temperature peaks. |
| **0:58–1:04** | High bridge wide → front-track tracking → side collapse + explosion | Rival's track buckles sideways like a snake right as the train rolls on; bridge collapses in fireball. | **Climax & payoff:** immediate visual consequence, hard cut on impact. |

---

## 3. Ready-to-Paste 3D Code Replication Prompt

```text
Build a 9:16 vertical (1080×1920, 30 fps) Three.js + Remotion 3D explainer video that is a 1:1 stylistic replica of "Why Perfect Railroads Don't Work.mp4":

1. WORLD & RENDERING:
   - Single Three.js WebGLRenderer (ACESFilmicToneMapping, PCFSoftShadowMap, PerspectiveCamera FOV 42–50°).
   - Warm golden-hour sky shader dome, matching linear THREE.Fog, warm DirectionalLight casting crisp ground shadows, and HemisphereLight fill.
   - Multi-layered 3D environment (foreground ground markings/props, midground characters & hero architecture, background fence/trees/structures for continuous parallax).

2. CHARACTER RIG (2D-ILLUSTRATED STICKMAN IN 3D):
   - Head: large round oblate sphere (~1/3 of total standing height) with thick dark BackSide cel outline.
   - Face: crisp 2D canvas-textured face plane mounted cleanly in front of the head with oversized white-sclera eyes, movable pupils + double specular highlights, thick expressive eyebrows, rosy cheeks, and dynamic mouths (neutral, shocked O, curious, focused smirk, toothy relieved smile).
   - Body: tailored athletic shirt/vest with collar, chest stripe, short sleeves, and shorts; thin tapered volumetric stick arms & legs with rounded elbow/knee joint spheres, rounded shoes/cleats, and character-specific headwear (cap/hat).
   - Grounding: dark contact shadow disk pinned directly under the character's feet in world coordinates.

3. CINEMATOGRAPHY & PACING (SHOT DIRECTOR RULES):
   - 0–2.5s Hook: open mid-action at a low 3/4 angle showing the core visual contradiction immediately before any explanation.
   - Rapid 1.5–4s beats: alternate between 3/4 action shots, tight macro close-ups on the tiny physical clue (gap/foot/mechanism), wide scale-establishing shots with animated measurement overlays (11m bar / caliper / stopwatch), and character reaction close-ups.
   - Converging comparison: reuse the exact same world coordinates and camera angle when contrasting the failed attempt vs. the successful attempt.
   - Ending: cut cleanly on the visual consequence (hard cut on action/result).

4. CAPTIONS & AUDIO:
   - Centered lower-middle captions (1–3 words per page, fontWeight 900, white with active word in #FACC15, 3px black stroke + drop shadow, clear of Shorts UI).
   - Energetic narration (TTS/VO) + frame-locked SFX (whoosh on camera cuts, impact on contacts, data-reveal on measurement clues, subtle background bed).
```
