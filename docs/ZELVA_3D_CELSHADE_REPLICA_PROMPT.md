# Zelva 3D Cel-Shaded Replica — Master Reference Breakdown & Code-Only Production Prompt

> **Reference Video:** `docs/How He Escaped The Real-Life Dexter Killer 😨.mp4` (`1080×1920`, `01:46`, 9:16 vertical)  
> **Goal:** Recreate the **exact** visual style, cinematography, lighting, pacing, and scriptwriting of the reference video using **100% pure 3D code (Three.js + Remotion)**—with **original stories, original niches, and original characters** (no copying the Dexter plot, no flat 2D SVG boxes, and no paid video-generation APIs like kie.ai / Seedance).

---

## 1. Frame-by-Frame Reference Analysis (Watch + REA Video)

### A. Visual & Color Architecture
- **Color Contrast (Signature Warm/Cool Split):**
  - **Cool Ambient / Night Base:** `#13233F` (deep slate navy), `#1E3A5F` (garage/interior shadow), `#2C4C7E` (moonlit exterior).
  - **Warm Key / Rim Accent:** `#F97316` (work-lamp orange), `#FDBA74` (warm skin/floor bounce), `#FACC15` (electric caption highlight).
  - **Character Palette:** High-saturation midtones with two-tone cel shadows and a bright rim halo (`#FDBA74` or `#38BDF8`) separating characters from dark backgrounds.
- **Linework & Surface Detail:**
  - Bold ink outlines (`#0B0F19`) around every silhouette and major crease.
  - Subtle cross-hatching / blush stippling on cheeks, noses, and knuckles.
  - White specular curl highlights on dark hair; crisp reflection streaks on glass, metal, and plastic tarps.
- **Typography & Captions:**
  - **Placement:** Lower-third center (`~26%–30%` from bottom).
  - **Chunking:** 2–3 words max per beat (e.g., `Imagine walking` / `into your hot` / `dates garage,`).
  - **Styling:** Heavy bold sans-serif, **no background pill box**, `#FACC15` yellow on the active spoken word, `#FFFFFF` on adjacent words, thick `#000000` stroke + drop shadow.

### B. Complete Shot-by-Shot Breakdown (`00:00–01:46`)

| Time | Shot Size & Angle | Camera Motion | Action & Expression | Lighting & Depth |
| --- | --- | --- | --- | --- |
| `00:00–00:03` | Medium-Wide, eye-level | Smooth backward dolly | Protagonist enters blue-lit garage, scratches head; killer silhouette creeps in from left. | Cool blue doorway vs warm interior haze; dark shadow on wall. |
| `00:03–00:04` | Medium side-profile | Quick whip-pan + punch-in | Taser zaps protagonist’s back; hair spikes up, mouth wide open in shock. | Bright cyan electric arc (`#38BDF8`) + orange floor lamp cone. |
| `00:04–00:06` | Extreme Close-Up (ECU) | Handheld shake + push-in | Masked killer points pistol straight at lens. | Shallow DOF blur on mask; sharp gun barrel in foreground. |
| `00:06–00:07` | Medium-Wide, slight high | Fast pan left-to-right | Protagonist thrown onto plastic tarp floor. | Pink/orange tarp reflections; chair in warm spotlight. |
| `00:07–00:11` | Low-angle Close-Up (floor) | Slow push-in | Face-down on tarp, silver duct tape over eyes, sweat drops, heavy breathing. | Warm floor bounce on cheek; cool blue background blur. |
| `00:12–00:13` | Wide high-angle | Slow crane-up / drift | Killer stands over taped victim holding pistol + sparking taser. | Strong orange work-lamp rim on killer’s legs and tarp creases. |
| `00:14–00:16` | Tight ECU (front) | Punch-in zoom | Victim clenches teeth, brows furrow above tape; fist rises in foreground. | Warm under-lighting on jaw; foreground fist out of focus. |
| `00:16–00:19` | Medium -> Close-Up | Hard cut on action | Rips off tape, grabs gun, realizes it is lightweight plastic. | High-contrast orange rim behind shoulders. |
| `00:20–00:23` | Medium 2-shot -> ECU | Rapid cut on punch | Punches killer repeatedly, breaks free. | Dynamic motion lines + warm lamp flare. |
| `00:24–00:26` | Ground-level front | Low tracking backward | Crawls fast under half-open corrugated garage door. | Bright orange gap under door vs cool blue asphalt. |
| `00:27–00:30` | Medium -> Low drag | Whip-tilt down | Stands up relieved, legs give out, killer drags him back by ankles. | Dusk sky `#2C4C7E` + warm garage glow behind killer. |
| `00:31–00:37` | Medium -> Car interior | Fast cut chain | Fights harder, knocks killer out, sprints to red car, drives off. | Headlight cone cutting through night fog. |
| `00:38–00:40` | Medium -> ECU | Slow ominous push-in | Killer stands in glowing garage doorway watching car leave. | Intense orange backlight silhouette + rim halo. |
| `00:41–00:55` | OTS -> Close-Up | Cut on dialogue | Act 2: Second victim arrives early; unmasked killer smiles & lies (*"I'm just a filmmaker"*). | Cool interior vs bright white key light on killer’s face. |
| `00:56–01:15` | OTS -> Phone ECU | Quick cut + buzz | Victim snaps garage photo on flip phone, sends to friend, walks back in & vanishes. | Warm sunset/orange vs cool night blue; phone screen glow. |
| `01:16–01:31` | Close-Up -> Desk POV | Push-in on shock | Worried friend takes photo to police; police arrest killer & find confession script on laptop. | Desk lamp warm pool + police red/blue flash. |
| `01:32–01:46` | Medium -> Prison ECU | Slow dolly-out behind bars | Survivor sees news; killer in orange jumpsuit smiles behind cell bars watching TV. | Cold concrete blue + barred window light shaft + foreground bars. |

---

## 2. Scripting & Pacing Formula (1-to-1 Replica Rules)

1. **Immediate Hook (`00:00–00:06`):** Open in-medias-res with second-person immersion (*"Imagine..."* / *"Bayangkan..."*) + an immediate visual threat or anomaly within 3 seconds.
2. **2–3 Second Beat Rule:** Never hold a single camera angle longer than `3.5s`. Every sentence or clause triggers a **new camera angle or cut**.
3. **Escalation Loop:** Setback → Internal decision (*"he thinks: I gotta..."*) → Action → Twist/Obstacle → Harder Action → Escape.
4. **Act 2 Parallel & Proof:** Introduce a second perspective/attempt that validates the danger or reveals the hidden mechanism.
5. **Irony / Full-Circle Payoff (`last 8s`):** End on a chilling or clever callback to the opening premise.
6. **Voiceover Rhythm:** `2.6–3.0 words/sec`, short 4–9 word sentences, zero filler, paired with subtle ambient tension bed + sharp transition SFX (`whoosh`, `riser`, `impact`).

---

## 3. Pure 3D Cel-Shaded Three.js Technical Blueprint

To achieve a **true 3D cel-shaded** look (not 2D SVG cards/boxes) in Three.js + Remotion:

1. **Toon Shading (`MeshToonMaterial` + Custom Gradient Map):**
   - Build a 3-band or 4-band `THREE.DataTexture` (`NearestFilter`) for crisp anime/comic shadow steps instead of smooth Gouraud/Lambert gradients.
2. **Inverted-Hull Ink Outlines:**
   - For every character mesh and key prop, attach a cloned `BackSide` mesh with `#0B0F19` `MeshBasicMaterial` extruded along vertex normals (`outlineWidth: 0.025–0.045`), giving authentic thick comic-book ink contours from any 3D camera angle.
3. **Fresnel Rim-Light Halo:**
   - Add a custom `onBeforeCompile` or additive Fresnel rim pass (`pow(1.0 - abs(dot(N, V)), 3.0)`) tinted `#FDBA74` (warm) or `#38BDF8` (cool) to replicate Zelva’s glowing character silhouettes.
4. **Articulated 3D Character Rigs (No Primitive Boxes):**
   - Build characters from sculpted `LatheGeometry` / `SphereGeometry` / `CapsuleGeometry` + hierarchical joint groups (`pelvis → spine → chest → neck → head → jaw/brows/eyelids`, `shoulder → upperArm → forearm → hand`), animated deterministically from Remotion’s `useCurrentFrame()`.
5. **3D Environment & Camera Rig:**
   - Full 3D rooms/exteriors (walls, doors, lamps, props, ground planes with `PCFSoftShadowMap`), `PerspectiveCamera` with dynamic FOV (`28°` for ECU compression, `45°` for wide), foreground blur elements (doorframes, fists, prison bars), and 3D particle systems (rain, dust, sparks).

---

## 4. Detailed Master Prompt (Copy & Paste for New 3D Cel-Shaded Episodes)

```markdown
You are building a 9:16 vertical animated YouTube Short (1080×1920, 30 fps, 45–60 seconds) in **pure Three.js + Remotion 3D code** (no external paid video APIs, no 2D SVG flat characters).

### 1. TARGET STYLE (1-TO-1 ZELVA REPLICA)
Replicate the exact visual style, cinematography, pacing, and script structure of `docs/How He Escaped The Real-Life Dexter Killer 😨.mp4`, applied to a **completely original niche, story, and characters** (do NOT reuse the Dexter plot or characters):
- **Niche / Topic:** [INSERT YOUR ORIGINAL NICHE — e.g., Deep-Sea Survival Mystery / Historical Escape / Everyday Physics Thriller / Urban Legend].
- **Characters:** [INSERT ORIGINAL CHARACTER DESIGNS — e.g., Lalisya (brown bob hair, yellow triangle hairclip, royal-blue knit sweater) or an original protagonist].

### 2. 3D CEL-SHADED RENDERING PIPELINE (THREE.JS)
- **Toon Materials:** Use `THREE.MeshToonMaterial` with a 3-step `DataTexture` (`NearestFilter`) for sharp, graphic comic-book shadow bands.
- **Inverted-Hull Ink Outlines:** Every character limb, head, hair tuft, and hero prop must have a `BackSide` ink-outline shell (`#0B0F19`) so silhouettes read like hand-inked 3D animation from every camera angle.
- **Warm/Cool Cinematic Lighting:**
  - `HemisphereLight`: cool night/sky (`#1E3A5F`) + warm ground bounce (`#7C2D12`).
  - `DirectionalLight` warm key (`#FDBA74`, `castShadow = true`, `PCFSoftShadowMap`).
  - `DirectionalLight` cool rim (`#38BDF8`) + local `SpotLight`/`PointLight` practicals (lamps, screens, sparks) to create Zelva’s signature glowing character rim.
- **Articulated 3D Characters:** Build smooth sculpted 3D meshes (`CapsuleGeometry`, `LatheGeometry`, subdivided `SphereGeometry`) with hierarchical joint pivots (`torso`, `head`, `eyebrows`, `eyelids`, `mouth`, `arms`, `hands`) driven deterministically by `useCurrentFrame()`.
- **3D Camera & Depth:**
  - Vary lens focal length per shot: `45°` FOV for wide spatial establishing shots, `28°` FOV for tense Extreme Close-Ups (ECU).
  - Include foreground framing elements (doorframes, hands, bars, props) and 3D atmospheric particles (dust motes, rain, sparks).
  - Animate camera every shot: slow push-in on tension, whip-pan on shock, low-angle tracking on action.

### 3. SCRIPTING & SHOT DIRECTION RULES
- **00:00–00:06 (Hook):** Start immediately in-medias-res with a second-person or visceral hook + unexpected twist/threat within 3 seconds.
- **Cut Cadence:** 12–18 sequential shots, `2.0s–3.5s` each. Every narrative beat gets its own distinct camera angle and visual action.
- **Escalation & Payoff:** Setup → Obstacle/Shock → Attempt → Setback/Twist → Resolution/Irony.
- **Audio & Captions:**
  - Crisp voiceover (`1.02x–1.06x` speed) + subtle ambient tension bed + transition SFX (`whoosh`, `riser`, `impact`).
  - **Zelva Captions:** 2–3 words per chunk, centered at `bottom: 28%`, bold sans-serif (`52px`, `900` weight), `#FACC15` yellow active word, `#FFFFFF` inactive words, heavy `#000000` outline/drop-shadow, **no background box**, **no debug badges**.

### 4. DELIVERABLE IN CODE
1. Create a deterministic episode builder script that generates/validates VO WAVs, computes exact frame boundaries, and outputs 2–3 word karaoke captions to JSON.
2. Create a Remotion + Three.js composition implementing all shots with `useCurrentFrame()` determinism (zero `Math.random()` inside render).
3. Run `npm run lint` (`eslint src && tsc`), render the full `1080×1920` MP4, and inspect key frames (Hook, Climax ECU, Payoff) to verify 3D cel-shading, ink outlines, lighting contrast, and caption legibility.
```
