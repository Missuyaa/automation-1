#!/usr/bin/env python3
"""Generate Lalisya's 5s 9:16 720p reaction clip from sh03.jpg using Gemini Omni 1.2 Flash."""

import getpass
import os
import re
import sys
import time
from pathlib import Path
from google import genai
from google.genai import errors, types

DEFAULT_KEYFRAME = Path("public/assets/s05/keyframes/s05e01/sh03.jpg")
DEFAULT_OUTPUT = Path("public/assets/s05/clips/S05E01_REACTION_QA.mp4")
MODEL = "gemini-omni-1.2-flash"

REACTION_PROMPT = (
    "Locked-off static close-up camera, zero camera movement, no zoom, no pan. "
    "Keep the exact 3D animated girl Lalisya from the starting frame, preserving her exact face, "
    "brown bob hair, yellow triangle hairclip on her side, knitted blue sweater, and warm terrace lighting. "
    "At the start (0-1.5s), her eyes look downward toward an off-screen glass on the table with a puzzled expression. "
    "Then (1.5-3.2s), her gaze freezes in curiosity, her eyebrows raise noticeably, and her head tilts slightly to the side "
    "as she reacts to something strange. Finally (3.2-5s), she shifts her eyes and turns her gaze directly into the camera lens "
    "with an inquisitive, inviting expression as if asking the viewer to figure it out together. "
    "Smooth natural facial animation, subtle blinking, no text, no captions, no overlays. "
    "Use this image as the starting frame."
)


def load_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key

    env_path = Path(".env")
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == "GEMINI_API_KEY" and v.strip():
                return v.strip().strip('"').strip("'")

    return getpass.getpass("Enter GEMINI_API_KEY: ").strip()


def sanitize_error(err: object, api_key: str = "") -> str:
    text = str(err)
    if api_key:
        text = text.replace(api_key, "[REDACTED_KEY]")
    text = re.sub(r"AIza[0-9A-Za-z_\-]{20,}", "[REDACTED_KEY]", text)
    text = re.sub(r"AQ\.[0-9A-Za-z_\-]{20,}", "[REDACTED_KEY]", text)
    text = re.sub(r"Bearer\s+[A-Za-z0-9_\-\.]+", "Bearer [REDACTED_TOKEN]", text, flags=re.IGNORECASE)
    return text


def main() -> int:
    if DEFAULT_OUTPUT.exists() and DEFAULT_OUTPUT.stat().st_size > 0:
        print(f"Existing clip found at {DEFAULT_OUTPUT} ({DEFAULT_OUTPUT.stat().st_size} bytes). Skipping generation.")
        return 0

    if not DEFAULT_KEYFRAME.exists():
        print(f"Missing keyframe: {DEFAULT_KEYFRAME}", file=sys.stderr)
        return 1

    api_key = load_api_key()
    if not api_key:
        print("GEMINI_API_KEY is empty.", file=sys.stderr)
        return 1

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(api_version="v1beta", timeout=600_000),
    )

    try:
        print(f"Uploading keyframe {DEFAULT_KEYFRAME}...")
        uploaded = client.files.upload(file=str(DEFAULT_KEYFRAME))
        while getattr(uploaded, "state", None) and str(uploaded.state).endswith("PROCESSING"):
            time.sleep(1)
            uploaded = client.files.get(name=uploaded.name)

        file_uri = uploaded.uri
        mime_type = uploaded.mime_type or "image/jpeg"
        print(f"Keyframe ready (mime={mime_type}). Creating interaction with {MODEL}...")

        interaction = client.interactions.create(
            model=MODEL,
            input=[
                {"type": "image", "uri": file_uri, "mime_type": mime_type},
                {"type": "text", "text": REACTION_PROMPT},
            ],
            response_format={
                "type": "video",
                "delivery": "uri",
                "aspect_ratio": "9:16",
                "duration": "5s",
                "resolution": "720p",
            },
        )

        output_video = getattr(interaction, "output_video", None)
        if not output_video or not getattr(output_video, "uri", None):
            print("API returned no output_video URI.", file=sys.stderr)
            return 1

        DEFAULT_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        video_bytes = client.files.download(file=output_video.uri)
        DEFAULT_OUTPUT.write_bytes(video_bytes)
        print(f"Saved generated clip to {DEFAULT_OUTPUT} ({len(video_bytes)} bytes).")
        return 0
    except errors.APIError as e:
        code = getattr(e, "code", "unknown")
        status = getattr(e, "status", "unknown")
        msg = sanitize_error(getattr(e, "message", e), api_key)
        print(f"APIError status={code} ({status}): {msg}", file=sys.stderr)
        return 1
    except Exception as e:
        print(f"Error: {sanitize_error(e, api_key)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
