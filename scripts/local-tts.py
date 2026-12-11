"""Local Indonesian TTS engine powered by ArboTTS Nina (FP32, CPU)."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from arbotts import ArboTTS


def normalize_peak(audio: np.ndarray, target_peak: float = 0.88) -> np.ndarray:
    peak = float(np.max(np.abs(audio))) if audio.size > 0 else 0.0
    if peak < 1e-6:
        return audio
    if peak > target_peak or peak < 0.35:
        return (audio * (target_peak / peak)).astype(np.float32)
    return audio.astype(np.float32)


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize Indonesian speech using ArboTTS Nina.")
    parser.add_argument("--text", required=True, help="Indonesian text to synthesize")
    parser.add_argument("--out", required=True, help="Output WAV file path")
    parser.add_argument("--tier", default=os.environ.get("LOCAL_TTS_VOICE", "nina"))
    parser.add_argument("--lang", default=os.environ.get("LOCAL_TTS_LANGUAGE", "id"))
    parser.add_argument("--speed", type=float, default=float(os.environ.get("LOCAL_TTS_SPEED", "0.97")))
    parser.add_argument("--verify-only", action="store_true", help="Only verify model load")
    args = parser.parse_args()

    if args.tier != "nina":
        print(f"ERROR: Expected tier='nina' (FP32), got '{args.tier}'", file=sys.stderr)
        return 2

    tts = ArboTTS(tier=args.tier)
    model_name = Path(str(tts.model_path)).name if getattr(tts, "model_path", None) else "unknown"
    if "int8" in model_name.lower():
        print(f"ERROR: Refusing INT8 model ({model_name}); FP32 Nina is required.", file=sys.stderr)
        return 3

    if args.verify_only:
        print(json.dumps({
            "ok": True,
            "tier": tts.tier,
            "model": model_name,
            "sampling_rate": int(tts.sampling_rate),
        }))
        return 0

    audio, latency_ms = tts.synthesize(args.text, lang=args.lang, speed=args.speed)
    audio = normalize_peak(np.asarray(audio, dtype=np.float32), target_peak=0.88)

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), audio, int(tts.sampling_rate), subtype="PCM_16")

    duration_sec = float(len(audio)) / float(tts.sampling_rate)
    print(json.dumps({
        "ok": True,
        "tier": tts.tier,
        "model": model_name,
        "lang": args.lang,
        "speed": args.speed,
        "sampling_rate": int(tts.sampling_rate),
        "duration_sec": round(duration_sec, 3),
        "latency_ms": round(float(latency_ms), 1),
        "out": str(out_path),
    }))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

