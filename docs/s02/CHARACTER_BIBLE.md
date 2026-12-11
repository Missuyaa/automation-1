# Character Bible — Season 2: Lalisya dan Kawan-Kawan

**Series:** Lalisya dan Kawan-Kawan  
**Season:** Misteri Otak dan Indra (Season 2)  
**Channel:** Maksudnya Gimana Sih  
**Visual Source of Truth:** `public/assets/MGS_Season2_CharacterKit/references/girl-turnaround.png`, `cast-concept.png`, `parts-atlas.png`, `expression-atlas.png`

---

## 1. Main Character: Lalisya

- **Age:** ~10 years old
- **Role:** Curious investigator, host, and protagonist.
- **Personality:** Friendly, observant, enthusiastically curious, asks "kenapa bisa begitu?", loves testing things with simple experiments.
- **Appearance & Color Palette:**
  - **Hair:** Warm dark brown shoulder-length wavy bob (`#4A2C23` base, `#6A4336` highlight, `#2B1B17` outline) with a signature **golden-yellow hairclip** (`#F5B935`) on her right temple (viewer's left).
  - **Skin:** Warm tan (`#F4B07A` base, `#D98D57` shadow, `#F28B72` cheek blush).
  - **Top:** Royal blue crewneck sweater (`#0F5BB5` base, `#0B438A` shadow) with ribbed collar, hem, and cuffs.
  - **Bottom:** Dark navy straight trousers (`#1D253C` base, `#131828` shadow).
  - **Shoes:** Cream/white sneakers (`#F7F3EA`) with royal blue stripes and soles.
- **Proportions (Rig Coordinate Space: ~300px wide × 620px tall at scale=1):**
  - Head-to-body ratio: ~1 : 3.1 (expressive stylized cartoon proportions).
  - Torso height: ~165px, Leg length (thigh + shin/shoe): ~275px, Arm length: ~185px.
- **Available Cutout Assets (`public/assets/s02/characters/lalisya/`):**
  - 12 transparent PNG body parts (`torso`, `head-neutral`, `upper-arm-left/right`, `forearm-left/right`, `hand-point`, `hand-wave`, `thigh-left/right`, `shin-left/right`).
  - 6 transparent PNG expression heads (`neutral`, `happy`, `talking`, `surprised`, `confused`, `thinking`).
- **Rig Reconstruction & Enhancements (`src/s02/rig/LalisyaRig.tsx`):**
  - **Neck connector:** Skin-toned SVG cylinder (`#F4B07A` with `#2B1B17` outline) bridging torso collar and head.
  - **Shoulder & elbow overlap:** Blue shoulder caps (`#0F5BB5`) and calibrated pivot points prevent gaps during arm raises/waves.
  - **Pelvis bridge:** Dark navy hip connector (`#1D253C`) prevents gaps between thighs during walking/running/sitting.
  - **Eyelid blink overlay:** Calibrated skin-toned eyelids over the eyes for natural deterministic blinking.
  - **Audio-driven mouth overlay:** Measured WAV RMS energy drives mouth openness (closed / slight / open / wide) on top of the active expression head. *Note: This is honest audio-energy-driven animation, not phoneme-level viseme alignment.*
  - **Hair secondary motion:** Subtle frame-driven sway/bounce on head movement.

---

## 2. Supporting Characters (from `cast-concept.png`)

Because `MGS_Season2_CharacterKit` only includes individual PNG cutout layers for Lalisya, Bimo, Rara, and Dito are documented here from `cast-concept.png` and implemented as **articulated SVG vector-cutout rigs** (`src/s02/rig/SupportingRigs.tsx`) preserving their exact reference designs, proportions, and color palettes.

### Bimo
- **Age:** ~8 years old (noticeably shorter than Lalisya, ~0.82× height).
- **Personality:** Energetic, funny, impulsive, often jumps to funny conclusions (e.g., "Jangan-jangan suaraku ketuker sama suara robot!").
- **Appearance:** Messy spiky brown hair with top cowlick (`#4A2C23`), teal/cyan crewneck sweater (`#0099A8`), dark navy shorts over dark leggings (`#1D253C`), white/teal sneakers.
- **Animation Capabilities:** Full hierarchical rig (torso, head, blinking eyes, eyebrows, mouth, arms, legs, bounce/wave/surprised/laughing).

### Rara
- **Age:** ~10–11 years old (slightly taller than Lalisya, ~1.03× height).
- **Personality:** Thoughtful, analytical, observant, notices patterns and loves explaining the "how" behind things.
- **Appearance:** Curly dark brown hair tied in two low fluffy pigtails with orange hair ties, round dark-rimmed glasses, bright orange pullover hoodie (`#E8831C`) with cream drawstrings and front kangaroo pocket, dark forest-green straight pants (`#254A39`), cream sneakers.
- **Animation Capabilities:** Full hierarchical rig with glasses, pigtails secondary motion, blinking, thinking/pointing/explaining poses.

### Dito
- **Age:** ~10–11 years old (~1.02× height).
- **Personality:** Adventurous, creative, loves testing things hands-on and trying mini-experiments.
- **Appearance:** Neat short dark brown hair, golden-yellow crewneck sweater (`#F2B42D`), classic blue jeans (`#284D85`), crisp white sneakers.
- **Animation Capabilities:** Full hierarchical rig with blinking, arm gestures, walking/idle, curious/excited expressions.

---

## 3. Voice & Language Policy

- **Language:** Indonesian only (`id`).
- **Narrator & Lalisya Voice:** ArboTTS Nina (FP32, CPU).
- **Supporting Characters:** Nonverbal reactions (nods, gasps, pointing, thinking, blinking, head tilts) during Nina's narration. Nina's identical voice is NOT assigned to Bimo, Rara, or Dito. A reusable `speakerConfig.ts` is prepared for future approved supporting voices.
