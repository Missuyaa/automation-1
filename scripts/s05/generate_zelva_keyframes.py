#!/usr/bin/env python3
"""Generate 11 consistent 9:16 Zelva-style cel-shaded comic keyframes for S05E01."""

import os
import sys
import time
from pathlib import Path
from google import genai
from google.genai import types

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "assets" / "s05" / "zelva_hybrid"
LALISYA_REF = ROOT / "public" / "assets" / "s05" / "ref" / "lalisya-3d-ref.jpg"
MODEL = "gemini-2.5-flash-image"

STYLE_GUIDE = (
    "Zelva Studio 2D/2.5D cel-shaded graphic novel animation style: "
    "bold clean black ink outlines, crisp two-tone cel shadows, subtle comic cross-hatching on skin and clothes, "
    "dramatic warm-amber (#F97316) rim lighting contrasted against deep midnight-blue (#13233F) ambient shadows. "
    "Vertical 9:16 framing, cinematic depth, NO text, NO captions, NO speech bubbles, NO UI overlays."
)

LALISYA_DESC = (
    "the girl Lalisya from the reference image (short brown bob hair, yellow triangle hairclip on her right side, "
    "royal-blue knit sweater, dark navy pants, white-and-blue sneakers), rendered in Zelva's bold ink-outlined cel-shaded comic style"
)

SHOTS = [
    (
        "sh01.png",
        True,
        f"Medium-wide eye-level shot of {LALISYA_DESC} walking alone on an empty midnight train station platform, "
        f"looking slightly back with a puzzled expression. Cool blue night atmosphere with a warm orange station lamp behind her, "
        f"and a dark shadowy figure lurking near the stairwell in the background. {STYLE_GUIDE}",
    ),
    (
        "sh02.png",
        True,
        f"Dramatic side-profile medium shot: a heavy metal security shutter has just slammed down behind {LALISYA_DESC}. "
        f"She whips around with wide shocked eyes as a mysterious man in a dark coat and cap steps into the warm orange lamp light. {STYLE_GUIDE}",
    ),
    (
        "sh03.png",
        False,
        f"Extreme close-up (ECU) facing a menacing figure in a dark coat and cap pointing a glowing red tactical flashlight "
        f"straight toward the camera lens. Bright red-orange lens glare, blurred dark background, intense suspense. {STYLE_GUIDE}",
    ),
    (
        "sh04.png",
        True,
        f"Low-angle close-up of {LALISYA_DESC} crouching behind a steel station bench in the dark. "
        f"Sweat drop on her temple, furrowed eyebrows, wide anxious eyes, warm orange floor bounce on her face. {STYLE_GUIDE}",
    ),
    (
        "sh05.png",
        True,
        f"Tight close-up of {LALISYA_DESC} with a determined expression, deliberately dropping her glowing smartphone "
        f"onto the station floor tiles as a decoy. Dramatic under-lighting from the phone screen. {STYLE_GUIDE}",
    ),
    (
        "sh06.png",
        True,
        f"Dynamic medium action shot: the dark-coated stalker turns away toward the glowing phone on the floor, "
        f"while {LALISYA_DESC} dashes rapidly in the background toward a side service door. Motion blur feel. {STYLE_GUIDE}",
    ),
    (
        "sh07.png",
        True,
        f"Ground-level front tracking shot of {LALISYA_DESC} sliding fast under a half-open corrugated metal service shutter. "
        f"Bright warm orange station glow behind her, cool blue rainy night pavement in the foreground. {STYLE_GUIDE}",
    ),
    (
        "sh08.png",
        False,
        f"Medium shot the next evening outside the train station: a young male commuter wearing round glasses and a light-blue "
        f"button-up shirt inspects a scratched, broken metal shutter lock with a suspicious expression. {STYLE_GUIDE}",
    ),
    (
        "sh09.png",
        False,
        f"Over-the-shoulder shot of the male commuter holding up a silver flip phone to snap a photo of the glowing orange "
        f"train station entrance at night. Clean phone screen showing the station doorway, no legible text. {STYLE_GUIDE}",
    ),
    (
        "sh10.png",
        False,
        f"Wide shot on the train station platform: two police officers in dark blue uniforms arresting the unmasked impostor "
        f"guard in handcuffs. Red and blue police strobe lights reflecting off the wet floor and pillars. {STYLE_GUIDE}",
    ),
    (
        "sh11.png",
        False,
        f"Medium close-up framed behind dark vertical iron prison bars in the foreground: the impostor guard in an orange "
        f"prison jumpsuit sitting in a cold dark concrete cell lit by a high barred window light shaft. {STYLE_GUIDE}",
    ),
]


def load_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("GEMINI_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found in environment or .env")


def main() -> int:
    api_key = load_api_key()
    client = genai.Client(api_key=api_key)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    ref_bytes = LALISYA_REF.read_bytes()

    for filename, use_ref, prompt in SHOTS:
        out_path = OUT_DIR / filename
        if out_path.exists() and out_path.stat().st_size > 10_000:
            print(f"[cache] {filename}")
            continue

        contents: list[object] = []
        if use_ref:
            contents.append(types.Part.from_bytes(data=ref_bytes, mime_type="image/jpeg"))
        contents.append(prompt)

        print(f"[generate] {filename} (ref={use_ref})...")
        resp = client.models.generate_content(
            model=MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
                image_config=types.ImageConfig(aspect_ratio="9:16"),
            ),
        )

        saved = False
        for cand in resp.candidates or []:
            for part in cand.content.parts or []:
                if getattr(part, "inline_data", None) and part.inline_data.data:
                    out_path.write_bytes(part.inline_data.data)
                    print(f"  -> saved {out_path.name} ({len(part.inline_data.data)} bytes)")
                    saved = True
                    break
            if saved:
                break

        if not saved:
            print(f"  !! failed to extract image for {filename}", file=sys.stderr)
            return 1
        time.sleep(0.5)

    print("All 11 Zelva-style comic keyframes ready!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
