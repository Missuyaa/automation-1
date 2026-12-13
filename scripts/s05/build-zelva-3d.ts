import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const S05_CONTENT_DIR = path.join(ROOT, "content", "seasons", "s05");
const VOICE_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover", "s05e01_zelva3d");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

export type Zelva3DBeat =
  | "platform-enter"
  | "shutter-ambush"
  | "flashlight-ecu"
  | "bench-hide"
  | "phone-decoy"
  | "service-dash"
  | "shutter-slide"
  | "commuter-notice"
  | "phone-photo"
  | "police-platform"
  | "prison-cell";

export interface Zelva3DShot {
  id: string;
  shotIndex: number;
  beat: Zelva3DBeat;
  dialogue: string;
  startFrame: number;
  endFrameExclusive: number;
  durationFrames: number;
  startSec: number;
  endSec: number;
  audioDelaySec: number;
  audioFile: string;
  sfxFile?: string;
}

export interface Zelva3DEpisode {
  id: string;
  season: "s05";
  episodeNumber: number;
  title: string;
  niche: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  durationSec: number;
  shots: Zelva3DShot[];
  captions: Caption[];
}

interface ShotSpec {
  id: string;
  beat: Zelva3DBeat;
  targetSec: number;
  dialogue: string;
  audioDelaySec: number;
  sfxFile?: string;
}

const SHOTS: ShotSpec[] = [
  {
    id: "S05E01_Z01",
    beat: "platform-enter",
    targetSec: 3.0,
    dialogue: "Bayangkan kamu sendirian di stasiun kereta tengah malam.",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "S05E01_Z02",
    beat: "shutter-ambush",
    targetSec: 2.8,
    dialogue: "Tiba-tiba pintu keluar terkunci, dan seseorang muncul!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "S05E01_Z03",
    beat: "flashlight-ecu",
    targetSec: 2.6,
    dialogue: "Senter merahnya langsung menyorot ke arahmu.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "S05E01_Z04",
    beat: "bench-hide",
    targetSec: 3.0,
    dialogue: "Lalisya bersembunyi di balik bangku besi sambil gemetar.",
    audioDelaySec: 0.15,
  },
  {
    id: "S05E01_Z05",
    beat: "phone-decoy",
    targetSec: 3.0,
    dialogue: "Tapi dia punya ide: menjatuhkan ponselnya sebagai umpan!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "S05E01_Z06",
    beat: "service-dash",
    targetSec: 2.8,
    dialogue: "Saat penguntit itu menoleh, Lalisya langsung kabur!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "S05E01_Z07",
    beat: "shutter-slide",
    targetSec: 3.0,
    dialogue: "Dia menyelinap di bawah celah pintu servis ke luar!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "S05E01_Z08",
    beat: "commuter-notice",
    targetSec: 3.2,
    dialogue: "Besoknya, penumpang lain melihat kunci pintu itu rusak.",
    audioDelaySec: 0.15,
  },
  {
    id: "S05E01_Z09",
    beat: "phone-photo",
    targetSec: 3.2,
    dialogue: "Dia langsung memfoto stasiun dan mengirimnya ke petugas.",
    audioDelaySec: 0.15,
  },
  {
    id: "S05E01_Z10",
    beat: "police-platform",
    targetSec: 3.2,
    dialogue: "Polisi datang dan menangkap penjaga palsu itu di peron!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "S05E01_Z11",
    beat: "prison-cell",
    targetSec: 3.6,
    dialogue: "Ternyata dia mengincar barang penumpang, dan berakhir di penjara.",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/final-transition.wav",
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

function buildZelvaCaptions(
  text: string,
  speechStartMs: number,
  speechDurationMs: number
): Caption[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const totalChars = words.reduce((acc, w) => acc + w.length + 1, 0) || 1;
  const captions: Caption[] = [];
  let cursorMs = speechStartMs + 25;
  const endLimit = speechStartMs + Math.max(280, speechDurationMs - 30);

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
  const speed = process.env.LOCAL_TTS_SPEED || "1.06";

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
  const speed = process.env.LOCAL_TTS_SPEED || "1.06";

  fs.mkdirSync(S05_CONTENT_DIR, { recursive: true });
  fs.mkdirSync(VOICE_DIR, { recursive: true });

  let frameCursor = 0;
  const shotsOut: Zelva3DShot[] = [];
  const allCaptions: Caption[] = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const spec = SHOTS[i];
    const targetFrames = Math.round(spec.targetSec * fps);
    const num = String(i + 1).padStart(2, "0");
    const audioFile = `assets/audio/voiceover/s05e01_zelva3d/sh${num}.wav`;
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
    const tailPadSec = i === SHOTS.length - 1 ? 0.35 : 0.15;
    const neededFrames = Math.ceil((spec.audioDelaySec + wavDurSec + tailPadSec) * fps);
    const durationFrames = Math.max(targetFrames, neededFrames);

    const shotStartMs = Math.round((frameCursor / fps) * 1000);
    const speechStartMs = shotStartMs + Math.round(spec.audioDelaySec * 1000);
    allCaptions.push(
      ...buildZelvaCaptions(spec.dialogue, speechStartMs, Math.round(wavDurSec * 1000))
    );

    const startFrame = frameCursor;
    const endFrameExclusive = frameCursor + durationFrames;
    frameCursor = endFrameExclusive;

    shotsOut.push({
      id: spec.id,
      shotIndex: i + 1,
      beat: spec.beat,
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

  const out: Zelva3DEpisode = {
    id: "S05E01",
    season: "s05",
    episodeNumber: 1,
    title: "Lalisya Terjebak di Stasiun Terakhir",
    niche: "Zelva-Style 3D Cel-Shaded Mystery & Survival",
    fps,
    width: 1080,
    height: 1920,
    durationInFrames: frameCursor,
    durationSec: Number((frameCursor / fps).toFixed(2)),
    shots: shotsOut,
    captions: allCaptions,
  };

  const outPath = path.join(S05_CONTENT_DIR, "e01.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`\nSaved ${path.relative(ROOT, outPath)}: ${out.durationSec}s (${out.durationInFrames}f)`);
}

main();
