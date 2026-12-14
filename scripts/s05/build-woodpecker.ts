import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { S05EpisodeData, S05ShotData } from "../../src/s05/types";

const ROOT = process.cwd();
const S05_CONTENT_DIR = path.join(ROOT, "content", "seasons", "s05");
const VOICE_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover", "s05e02_woodpecker");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

interface ShotSpec {
  id: string;
  label: string;
  targetSec: number;
  clipName: string;
  cameraShake: boolean;
  dialogue: string;
  audioDelaySec: number;
  reuseWav?: string;
  sfxFile?: string;
}

const SHOTS: ShotSpec[] = [
  {
    id: "O01",
    label: "Hook: 20x Per Detik Anti Pusing",
    targetSec: 5.0,
    clipName: "O01.mp4",
    cameraShake: false,
    dialogue:
      "Burung pelatuk mematuk pohon dua puluh kali per detik—setara tabrakan mobil—tapi otaknya nggak pernah pusing!",
    audioDelaySec: 0.25,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "O02",
    label: "Slogan & Pembuka Perbandingan",
    targetSec: 5.0,
    clipName: "O02.mp4",
    cameraShake: false,
    dialogue: "Maksudnya gimana sih? Mari kita bahas!",
    audioDelaySec: 0.3,
    reuseWav: "assets/audio/voiceover/s02e02/s02e02-catchphrase.wav",
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "O03",
    label: "Perbandingan Bersebelahan: Gelombang Kejut",
    targetSec: 5.0,
    clipName: "O03.mp4",
    cameraShake: false,
    dialogue:
      "Kalau burung biasa nekat mematuk sekeras itu, gelombang benturannya langsung menghantam otak dan bikin gegar!",
    audioDelaySec: 0.2,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "O04",
    label: "Rahasia 1: Tulang Spons Peredam",
    targetSec: 5.0,
    clipName: "O04.mp4",
    cameraShake: false,
    dialogue:
      "Rahasia pertama: tengkorak burung pelatuk punya tulang spons berongga kayak helm peredam benturan!",
    audioDelaySec: 0.2,
    sfxFile: "assets/audio/sfx/data-reveal.wav",
  },
  {
    id: "O05",
    label: "Rahasia 2: Sabuk Pengaman Tulang Lidah",
    targetSec: 5.0,
    clipName: "O05.mp4",
    cameraShake: false,
    dialogue:
      "Ditambah tulang lidahnya yang super panjang melingkar memeluk otak kayak sabuk pengaman!",
    audioDelaySec: 0.2,
    sfxFile: "assets/audio/sfx/interface.wav",
  },
  {
    id: "O06",
    label: "Melesat Naik Meninggalkan Burung Biasa",
    targetSec: 5.0,
    clipName: "O06.mp4",
    cameraShake: false,
    dialogue:
      "Hasilnya, burung pelatuk terus melesat naik mencari mangsa dengan presisi, meninggalkan burung biasa yang tumbang di bawah.",
    audioDelaySec: 0.2,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "O07",
    label: "Payoff Akhir: Aman 100 Persen",
    targetSec: 5.0,
    clipName: "O07.mp4",
    cameraShake: false,
    dialogue:
      "Makanya meski kepalanya dihantam ribuan kali sehari… otaknya tetap aman seratus persen!",
    audioDelaySec: 0.2,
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
  const shotsOut: S05ShotData[] = [];
  const allCaptions: Caption[] = [];

  for (let i = 0; i < SHOTS.length; i++) {
    const spec = SHOTS[i];
    const targetFrames = Math.round(spec.targetSec * fps);

    let audioFile: string;
    let wavAbs: string;
    if (spec.reuseWav) {
      audioFile = spec.reuseWav;
      wavAbs = path.join(ROOT, "public", spec.reuseWav);
      if (!fs.existsSync(wavAbs)) throw new Error(`Missing reused WAV: ${wavAbs}`);
    } else {
      const num = String(i + 1).padStart(2, "0");
      audioFile = `assets/audio/voiceover/s05e02_woodpecker/o${num}.wav`;
      wavAbs = path.join(VOICE_DIR, `o${num}.wav`);
      const metaAbs = path.join(VOICE_DIR, `o${num}.meta.json`);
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
    }

    const wavDurSec = readWavDurationSec(wavAbs);
    const tailPadSec = i === SHOTS.length - 1 ? 0.9 : 0.35;
    const neededFrames = Math.ceil((spec.audioDelaySec + wavDurSec + tailPadSec) * fps);
    const durationFrames = Math.max(Math.round(targetFrames * 0.7), neededFrames);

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
      label: spec.label,
      clipFile: "",
      clipReady: false,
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

  const out: S05EpisodeData = {
    id: "S05E02",
    season: "s05",
    episodeNumber: 2,
    title: "Anti Pusing Burung Pelatuk",
    fps,
    width: 1080,
    height: 1920,
    durationInFrames: frameCursor,
    durationSec: Number((frameCursor / fps).toFixed(2)),
    shots: shotsOut,
    captions: allCaptions,
  };

  const outPath = path.join(S05_CONTENT_DIR, "e02.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`\nSaved ${path.relative(ROOT, outPath)}: ${out.durationSec}s (${out.durationInFrames}f)`);
}

main();
