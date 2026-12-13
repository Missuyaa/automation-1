import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const S05_CONTENT_DIR = path.join(ROOT, "content", "seasons", "s05");
const VOICE_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover", "s05e01_mystery");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

export interface MysteryShotData {
  id: string;
  shotIndex: number;
  label: string;
  visualKind: "video-clip" | "keyframe" | "threejs-shutter";
  videoFile?: string;
  imageFile?: string;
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

export interface MysteryEpisodeData {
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
  shots: MysteryShotData[];
  captions: Caption[];
}

interface ShotSpec {
  id: string;
  label: string;
  targetSec: number;
  visualKind: "video-clip" | "keyframe" | "threejs-shutter";
  videoFile?: string;
  imageFile?: string;
  dialogue: string;
  audioDelaySec: number;
  reuseWav?: string;
  sfxFile?: string;
}

const SHOTS: ShotSpec[] = [
  {
    id: "M01",
    label: "Hook: Misteri Stasiun Tengah Malam",
    targetSec: 3.4,
    visualKind: "video-clip",
    videoFile: "assets/s05/clips/S05E01_SH01_HOOK.mp4",
    dialogue: "Pernah dengar misteri stasiun yang cuma muncul tengah malam?",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "M02",
    label: "Pintu Tertutup Sendiri",
    targetSec: 3.4,
    visualKind: "video-clip",
    videoFile: "assets/s05/clips/S05E01_SH02_SHOCK.mp4",
    dialogue: "Lalisya terjebak saat pintu peron mendadak tertutup sendiri.",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "M03",
    label: "Sosok Senter Merah",
    targetSec: 3.0,
    visualKind: "video-clip",
    videoFile: "assets/s05/clips/S05E01_SH03_FLASHLIGHT.mp4",
    dialogue: "Sosok misterius muncul dengan senter merah menyilaukan.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "M04",
    label: "Hilang Tanpa Jejak",
    targetSec: 3.2,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh04.jpg",
    dialogue: "Saat Lalisya bersembunyi, sosok itu hilang tanpa jejak.",
    audioDelaySec: 0.15,
  },
  {
    id: "M05",
    label: "Kalimat Andalan Lalisya",
    targetSec: 4.0,
    visualKind: "video-clip",
    videoFile: "assets/s05/clips/S05E01_LALISYA_SLOGAN.mp4",
    dialogue: "Maksudnya gimana sih? Mari kita bahas!",
    audioDelaySec: 0.85,
    reuseWav: "assets/audio/voiceover/s02e02/s02e02-catchphrase.wav",
  },
  {
    id: "M06",
    label: "Cahaya Aneh & Umpan",
    targetSec: 3.5,
    visualKind: "video-clip",
    videoFile: "assets/s05/clips/S05E01_SH05_PHONE_DROP.mp4",
    dialogue: "Banyak yang mengira itu hantu, padahal bukan.",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/riser.wav",
  },
  {
    id: "M07",
    label: "Penipuan di Balik Misteri",
    targetSec: 3.2,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh06.jpg",
    dialogue: "Ternyata ada pelaku yang sengaja mematikan lampu stasiun.",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "M08",
    label: "Celah Pintu Servis",
    targetSec: 2.8,
    visualKind: "threejs-shutter",
    dialogue: "Satu-satunya jalan keluar lewat celah pintu servis ini.",
    audioDelaySec: 0.1,
    sfxFile: "assets/audio/sfx/impact.wav",
  },
  {
    id: "M09",
    label: "Kunci Dirusak",
    targetSec: 3.2,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh08.jpg",
    dialogue: "Besoknya, penumpang lain menemukan kunci pintu sengaja dirusak.",
    audioDelaySec: 0.15,
  },
  {
    id: "M10",
    label: "Bukti Foto",
    targetSec: 3.0,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh09.jpg",
    dialogue: "Foto itu langsung dikirim ke keamanan stasiun.",
    audioDelaySec: 0.15,
  },
  {
    id: "M11",
    label: "Penangkapan Pelaku",
    targetSec: 3.4,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh10.jpg",
    dialogue: "Akhirnya polisi membongkar pelaku yang menyamar jadi petugas!",
    audioDelaySec: 0.15,
    sfxFile: "assets/audio/sfx/whoosh.wav",
  },
  {
    id: "M12",
    label: "Payoff Penutup",
    targetSec: 3.6,
    visualKind: "keyframe",
    imageFile: "assets/s05/zelva_hybrid/sh11.jpg",
    dialogue: "Misteri stasiun berhantu itu ternyata ulah manusia di balik jeruji.",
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
  const shotsOut: MysteryShotData[] = [];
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
      audioFile = `assets/audio/voiceover/s05e01_mystery/sh${num}.wav`;
      wavAbs = path.join(VOICE_DIR, `sh${num}.wav`);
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
      label: spec.label,
      visualKind: spec.visualKind,
      ...(spec.videoFile ? { videoFile: spec.videoFile } : {}),
      ...(spec.imageFile ? { imageFile: spec.imageFile } : {}),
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

  const out: MysteryEpisodeData = {
    id: "S05E01",
    season: "s05",
    episodeNumber: 1,
    title: "Misteri Stasiun Tengah Malam",
    niche: "Misteri Tak Terduga + Penjelasan Lalisya (Zelva Style)",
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
