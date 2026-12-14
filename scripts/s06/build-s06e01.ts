import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { S06EpisodeData, S06ShotData } from "../../src/s06/types";

const ROOT = process.cwd();
const S06_CONTENT_DIR = path.join(ROOT, "content", "seasons", "s06");
const VOICE_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover", "s06e01_stickman");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

interface ShotSpec {
  id: string;
  label: string;
  minSec: number;
  tailPadSec: number;
  cameraShake: boolean;
  dialogue: string;
  audioDelaySec: number;
  sfxFile?: string;
}

const SHOTS: ShotSpec[] = [
  {
    id: "SH01",
    label: "Hook: Lompat ke Sudut Benar",
    minSec: 2.3,
    tailPadSec: 0.25,
    cameraShake: false,
    dialogue: "Lompatnya udah ke sudut yang benar.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sound-effect/transition-whoosh.mp3",
  },
  {
    id: "SH02",
    label: "Kok Bolanya Masih Masuk?",
    minSec: 2.2,
    tailPadSec: 0.3,
    cameraShake: true,
    dialogue: "Kok bolanya masih masuk?",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "SH03",
    label: "Match Cut ke Titik Penalti",
    minSec: 1.6,
    tailPadSec: 0.25,
    cameraShake: false,
    dialogue: "Coba lihat lagi.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/s04/tape-stop.wav",
  },
  {
    id: "SH04",
    label: "Medium-Wide 3/4: Maksudnya Gimana Sih",
    minSec: 3.2,
    tailPadSec: 0.3,
    cameraShake: false,
    dialogue: "Maksudnya gimana sih, mari kita bahas.",
    audioDelaySec: 0.12,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "SH05",
    label: "POV Kiper: Langkah Terakhir",
    minSec: 3.1,
    tailPadSec: 0.3,
    cameraShake: false,
    dialogue: "Dari sini, coba lihat langkah terakhirnya.",
    audioDelaySec: 0.12,
    sfxFile: "assets/audio/sound-effect/transition-whoosh.mp3",
  },
  {
    id: "SH06",
    label: "Close-up Sepatu: Kaki Menapak",
    minSec: 2.4,
    tailPadSec: 0.55,
    cameraShake: false,
    dialogue: "Lihat kaki yang menapak.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/data-reveal.wav",
  },
  {
    id: "SH07",
    label: "Ancang-ancang dari Belakang, Kaki Maju Mengenai Bola",
    minSec: 3.3,
    tailPadSec: 0.3,
    cameraShake: false,
    dialogue: "Arahnya bisa kasih petunjuk ke mana bola bakal pergi.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/interface.wav",
  },
  {
    id: "SH08",
    label: "Wide Samping: 11 Meter Setengah Detik",
    minSec: 3.8,
    tailPadSec: 0.45,
    cameraShake: false,
    dialogue: "Dari sebelas meter, bola cepat bisa sampai dalam setengah detik.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/s04/dry-tap.wav",
  },
  {
    id: "SH09",
    label: "Kamera Pembuka: Tangan Terlambat",
    minSec: 3.6,
    tailPadSec: 0.35,
    cameraShake: true,
    dialogue: "Begitu bola lewat, tangannya baru sampai.",
    audioDelaySec: 0.12,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "SH10",
    label: "Close-up Sepatu lalu Lutut Kiper Bergerak Awal",
    minSec: 4.4,
    tailPadSec: 0.35,
    cameraShake: false,
    dialogue: "Sekarang, dia mulai bergerak begitu membaca langkah terakhir.",
    audioDelaySec: 0.12,
    sfxFile: "assets/audio/sound-effect/transition-whoosh.mp3",
  },
  {
    id: "SH11",
    label: "Frame Pembuka: Menuju Sudut yang Sama",
    minSec: 3.2,
    tailPadSec: 0.55,
    cameraShake: false,
    dialogue: "Bolanya menuju sudut yang sama.",
    audioDelaySec: 0.12,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "SH12",
    label: "Klimaks: Kiper Menangkap Bola di Depan Garis",
    minSec: 3.2,
    tailPadSec: 0.65,
    cameraShake: true,
    dialogue: "Kali ini, tangannya sampai duluan.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
];

function readWavDurationSec(wavPath: string): number {
  const buf = fs.readFileSync(wavPath);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`Invalid WAV header in ${wavPath}`);
  }
  const byteRate = buf.readUInt32LE(28);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "data") return chunkSize / byteRate;
    offset += 8 + chunkSize;
  }
  throw new Error(`Missing data chunk in ${wavPath}`);
}

function buildCaptions(
  text: string,
  speechStartMs: number,
  speechDurationMs: number
): Caption[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const totalChars = words.reduce((acc, w) => acc + w.length + 1, 0) || 1;
  const captions: Caption[] = [];
  let cursorMs = speechStartMs + 20;
  const endLimit = speechStartMs + Math.max(280, speechDurationMs - 25);

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const wDur = Math.max(85, Math.round(((w.length + 1) / totalChars) * (endLimit - speechStartMs)));
    const wEnd = i === words.length - 1 ? endLimit : Math.min(endLimit, cursorMs + wDur);
    const isPageStart = i % 3 === 0;
    const isPageEnd = i === words.length - 1 || (i + 1) % 3 === 0;

    captions.push({
      text: isPageStart ? w : ` ${w}`,
      startMs: cursorMs,
      endMs: wEnd,
      timestampMs: Math.round((cursorMs + wEnd) / 2),
      confidence: 1,
      ...(isPageEnd ? { pageBreakAfter: true } : {}),
    });
    cursorMs = wEnd;
  }
  return captions;
}

function runLocalTts(text: string, outWav: string, shotId: string) {
  if (!fs.existsSync(VENV_PYTHON)) {
    throw new Error(`[${shotId}] Python venv not found at ${VENV_PYTHON}`);
  }
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "1.02";

  const stdout = execFileSync(
    VENV_PYTHON,
    [
      path.join(ROOT, "scripts", "local-tts.py"),
      "--text",
      text,
      "--out",
      outWav,
      "--tier",
      voice,
      "--lang",
      lang,
      "--speed",
      speed,
    ],
    { encoding: "utf-8", stdio: ["ignore", "pipe", "inherit"] }
  );
  return JSON.parse(stdout.trim()) as { ok: boolean; duration_sec: number };
}

function main() {
  const fps = 30;
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "1.02";

  fs.mkdirSync(S06_CONTENT_DIR, { recursive: true });
  fs.mkdirSync(VOICE_DIR, { recursive: true });

  let frameCursor = 0;
  const shotsOut: S06ShotData[] = [];
  const allCaptions: Caption[] = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const spec = SHOTS[i];
    const num = String(i + 1).padStart(2, "0");
    const audioFile = `assets/audio/voiceover/s06e01_stickman/sh${num}.wav`;
    const wavAbs = path.join(VOICE_DIR, `sh${num}.wav`);
    const metaAbs = path.join(VOICE_DIR, `sh${num}.meta.json`);
    const hash = crypto
      .createHash("sha256")
      .update(`${spec.dialogue}|${voice}|${lang}|${speed}`)
      .digest("hex");

    let valid = false;
    if (fs.existsSync(wavAbs) && fs.existsSync(metaAbs)) {
      const meta = JSON.parse(fs.readFileSync(metaAbs, "utf-8")) as { hash?: string };
      if (meta.hash === hash && fs.statSync(wavAbs).size > 4000) valid = true;
    }
    if (!valid) {
      console.log(`  [arbotts:nina] ${spec.id}: "${spec.dialogue}"`);
      const info = runLocalTts(spec.dialogue, wavAbs, spec.id);
      fs.writeFileSync(metaAbs, JSON.stringify({ hash, ...info }, null, 2));
    } else {
      console.log(`  [cache] ${spec.id}`);
    }

    const wavDurSec = readWavDurationSec(wavAbs);
    const neededFrames = Math.ceil((spec.audioDelaySec + wavDurSec + spec.tailPadSec) * fps);
    const minFrames = Math.round(spec.minSec * fps);
    const durationFrames = Math.max(minFrames, neededFrames);

    const shotStartMs = Math.round((frameCursor / fps) * 1000);
    const speechStartMs = shotStartMs + Math.round(spec.audioDelaySec * 1000);
    allCaptions.push(
      ...buildCaptions(spec.dialogue, speechStartMs, Math.round(wavDurSec * 1000))
    );

    const startFrame = frameCursor;
    const endFrameExclusive = frameCursor + durationFrames;
    frameCursor = endFrameExclusive;

    shotsOut.push({
      id: spec.id,
      shotIndex: i + 1,
      label: spec.label,
      clipFile: "",
      clipReady: true,
      cameraShake: spec.cameraShake,
      dialogue: spec.dialogue,
      startFrame,
      endFrameExclusive,
      durationFrames,
      startSec: Number((startFrame / fps).toFixed(2)),
      endSec: Number((endFrameExclusive / fps).toFixed(2)),
      audioDelaySec: spec.audioDelaySec,
      audioFile,
      ...(spec.sfxFile ? { sfxFile: spec.sfxFile } : {}),
    });
  }

  const out: S06EpisodeData = {
    id: "S06E01",
    season: "s06",
    episodeNumber: 1,
    title: "Kiper Sudah Benar Arah. Kok Masih Gol?",
    fps,
    width: 1080,
    height: 1920,
    durationInFrames: frameCursor,
    durationSec: Number((frameCursor / fps).toFixed(2)),
    shots: shotsOut,
    captions: allCaptions,
  };

  const outPath = path.join(S06_CONTENT_DIR, "e01.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`\nSaved ${path.relative(ROOT, outPath)}: ${out.durationSec}s (${out.durationInFrames}f)`);
  for (const s of shotsOut) {
    console.log(`  ${s.id}: ${s.startSec}s -> ${s.endSec}s (${s.durationFrames}f)`);
  }
}

main();
