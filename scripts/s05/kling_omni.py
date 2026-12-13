#!/usr/bin/env python3
"""Generate 9:16 Zelva-style Owl Mystery clips via Kling 3.0 Omni API."""

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE_URL = "https://api-singapore.klingai.com"


def load_kling_key() -> str:
    key = os.environ.get("KLING_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("KLING_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("KLING_API_KEY not found in environment or .env")


def submit_omni(api_key: str, prompt: str, duration: int = 5, resolution: str = "720p") -> dict:
    payload = {
        "contents": [{"type": "prompt", "text": prompt}],
        "settings": {
            "resolution": resolution,
            "duration": duration,
            "aspect_ratio": "9:16",
            "multi_shot": False,
        },
    }
    req = urllib.request.Request(
        f"{BASE_URL}/omni-video/kling-3.0-omni",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code}: {body}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--duration", type=int, default=5)
    parser.add_argument("--resolution", default="720p")
    args = parser.parse_args()

    out_path = Path(args.output)
    if out_path.exists() and out_path.stat().st_size > 10_000:
        print(f"[cache] {out_path}")
        return 0

    api_key = load_kling_key()
    print(f"Submitting to Kling 3.0 Omni ({args.duration}s, {args.resolution})...")
    res = submit_omni(api_key, args.prompt, args.duration, args.resolution)
    print("Submit response:", json.dumps(res, indent=2)[:800])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
