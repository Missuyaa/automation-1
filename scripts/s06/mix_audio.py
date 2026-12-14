import json
import os
import subprocess
import sys
import tempfile
import wave
import numpy as np

ROOT = os.getcwd()
EP_KEY = sys.argv[1] if len(sys.argv) > 1 else "e01"
EP_PATH = os.path.join(ROOT, "content", "seasons", "s06", f"{EP_KEY}.json")
OUT_WAV = os.path.join(ROOT, "public", "assets", "audio", f"s06{EP_KEY}_master.wav")
FFMPEG_EXE = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
TARGET_SR = 44100


def read_audio_mono_or_stereo(path: str) -> np.ndarray:
    ext = os.path.splitext(path)[1].lower()
    wav_path = path
    tmp_wav = None
    if ext != ".wav":
        fd, tmp_wav = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        subprocess.run(
            [FFMPEG_EXE, "-y", "-hide_banner", "-loglevel", "error", "-i", path, "-ac", "2", "-ar", str(TARGET_SR), "-c:a", "pcm_s16le", tmp_wav],
            check=True,
        )
        wav_path = tmp_wav

    try:
        with wave.open(wav_path, "rb") as w:
            ch = w.getnchannels()
            sw = w.getsampwidth()
            sr = w.getframerate()
            frames = w.readframes(w.getnframes())
    finally:
        if tmp_wav and os.path.exists(tmp_wav):
            os.remove(tmp_wav)

    if sw == 2:
        data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    else:
        raise ValueError(f"Unsupported sample width {sw} in {path}")
    if ch == 1:
        data = np.stack([data, data], axis=1)
    else:
        data = data.reshape(-1, ch)[:, :2]
    if sr != TARGET_SR:
        old_len = data.shape[0]
        new_len = int(round(old_len * TARGET_SR / sr))
        x_old = np.linspace(0, 1, old_len)
        x_new = np.linspace(0, 1, new_len)
        data = np.stack([np.interp(x_new, x_old, data[:, 0]), np.interp(x_new, x_old, data[:, 1])], axis=1)
    return data


def main():
    with open(EP_PATH, "r", encoding="utf-8") as f:
        ep = json.load(f)

    fps = ep["fps"]
    total_samples = int(round((ep["durationInFrames"] / fps) * TARGET_SR))
    mix = np.zeros((total_samples, 2), dtype=np.float32)

    bgm_path = os.path.join(ROOT, "public", "assets", "audio", "music", "ambient-documentary.wav")
    if os.path.exists(bgm_path):
        bgm = read_audio_mono_or_stereo(bgm_path) * 0.07
        n = min(total_samples, bgm.shape[0])
        mix[:n] += bgm[:n]

    for shot in ep["shots"]:
        start_sec = shot["startFrame"] / fps
        vo_start = int(round((start_sec + shot["audioDelaySec"]) * TARGET_SR))
        vo_path = os.path.join(ROOT, "public", shot["audioFile"])
        if os.path.exists(vo_path):
            vo = read_audio_mono_or_stereo(vo_path) * 0.96
            end = min(total_samples, vo_start + vo.shape[0])
            if end > vo_start:
                mix[vo_start:end] += vo[: end - vo_start]

        if "sfxFile" in shot and shot["sfxFile"]:
            sfx_start = int(round(start_sec * TARGET_SR))
            sfx_path = os.path.join(ROOT, "public", shot["sfxFile"])
            if os.path.exists(sfx_path):
                sfx = read_audio_mono_or_stereo(sfx_path) * 0.36
                end = min(total_samples, sfx_start + sfx.shape[0])
                if end > sfx_start:
                    mix[sfx_start:end] += sfx[: end - sfx_start]

    mix = np.clip(mix, -0.98, 0.98)
    pcm = (mix * 32767.0).astype(np.int16)
    with wave.open(OUT_WAV, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(TARGET_SR)
        w.writeframes(pcm.tobytes())
    print(f"Mixed {OUT_WAV} ({total_samples / TARGET_SR:.2f}s)")


if __name__ == "__main__":
    main()
