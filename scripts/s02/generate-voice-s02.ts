import "dotenv/config";
import type { Caption } from "@remotion/captions";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { S02EpisodeData } from "../../src/shared/types/episode";

const ROOT = process.cwd();
const seasonIdx = process.argv.indexOf("--season");
const SEASON = seasonIdx >= 0 && process.argv[seasonIdx + 1] ? process.argv[seasonIdx + 1] : "s02";
const EPISODES_DIR = path.join(ROOT, "content", "seasons", SEASON);
const VOICE_PUBLIC_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(ROOT, ".venv", "Scripts", "python.exe")
    : path.join(ROOT, ".venv", "bin", "python");

function readWavInfo(wavPath: string): {
  durationSec: number;
  sampleRate: number;
  samples: Int16Array;
} {
  const buf = fs.readFileSync(wavPath);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`Invalid WAV header in ${wavPath}`);
  }
  const sampleRate = buf.readUInt32LE(24);
  const byteRate = buf.readUInt32LE(28);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "data") {
      const dataStart = offset + 8;
      const sampleCount = Math.floor(chunkSize / 2);
      const samples = new Int16Array(
        buf.buffer,
        buf.byteOffset + dataStart,
        sampleCount
      );
      return {
        durationSec: chunkSize / byteRate,
        sampleRate,
        samples,
      };
    }
    offset += 8 + chunkSize;
  }
  throw new Error(`Missing data chunk in ${wavPath}`);
}

/**
 * Computes normalized per-frame (30fps) RMS speech energy (0..1) from PCM16 WAV.
 * Used for honest audio-energy-driven mouth animation (not phoneme visemes).
 */
function computeSpeechEnvelope(
  samples: Int16Array,
  sampleRate: number,
  fps: number,
  totalFrames: number
): number[] {
  const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
  const rawRms: number[] = [];
  let maxRms = 0.001;

  for (let f = 0; f < totalFrames; f++) {
    const start = f * samplesPerFrame;
    if (start >= samples.length) {
      rawRms.push(0);
      continue;
    }
    const end = Math.min(samples.length, start + samplesPerFrame);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const norm = samples[i] / 32768;
      sumSq += norm * norm;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    if (rms > maxRms) maxRms = rms;
    rawRms.push(rms);
  }

  return rawRms.map((v) => Number(Math.min(1, v / (maxRms * 0.82)).toFixed(3)));
}

function buildIndonesianCaptionsFromDuration(
  text: string,
  sceneStartMs: number,
  speechDurationMs: number
): Caption[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const totalChars = sentences.reduce((acc, s) => acc + s.length, 0) || 1;
  const captions: Caption[] = [];
  let cursorMs = sceneStartMs + 80;

  for (const sentence of sentences) {
    const sentDurMs = Math.max(
      400,
      Math.round((sentence.length / totalChars) * (speechDurationMs - 160))
    );
    const words = sentence.split(/\s+/).filter(Boolean);
    const wordChars = words.reduce((acc, w) => acc + w.length + 1, 0) || 1;
    let wordCursor = cursorMs;
    const sentEnd = cursorMs + sentDurMs;

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const wDur = Math.max(90, Math.round(((w.length + 1) / wordChars) * sentDurMs));
      const wEnd = i === words.length - 1 ? sentEnd : Math.min(sentEnd, wordCursor + wDur);
      const isPageEnd = i === words.length - 1 || (i + 1) % 7 === 0;
      const isPageStart = i % 7 === 0;

      captions.push({
        text: isPageStart ? w : ` ${w}`,
        startMs: wordCursor,
        endMs: wEnd,
        timestampMs: Math.round((wordCursor + wEnd) / 2),
        confidence: 1,
        ...(isPageEnd ? { pageBreakAfter: true } : {}),
      });
      wordCursor = wEnd;
    }
    cursorMs = sentEnd;
  }
  return captions;
}

function runLocalTts(text: string, outWav: string) {
  if (!fs.existsSync(VENV_PYTHON)) {
    throw new Error(`Virtual environment Python not found at ${VENV_PYTHON}.`);
  }
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "0.97";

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
  return JSON.parse(stdout.trim()) as {
    ok: boolean;
    model: string;
    duration_sec: number;
    sampling_rate: number;
  };
}

function main() {
  const voice = process.env.LOCAL_TTS_VOICE || "nina";
  const lang = process.env.LOCAL_TTS_LANGUAGE || "id";
  const speed = process.env.LOCAL_TTS_SPEED || "0.97";
  const force = process.argv.includes("--force");

  console.log(`🎙️ Generating Season 2 Indonesian narration via ArboTTS (${voice}, lang=${lang}, speed=${speed})...`);

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  for (const file of epFiles) {
    const epPath = path.join(EPISODES_DIR, file);
    const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as S02EpisodeData;
    const epVoiceDir = path.join(VOICE_PUBLIC_DIR, ep.id.toLowerCase());
    fs.mkdirSync(epVoiceDir, { recursive: true });

    console.log(`\n🎬 ${ep.id} — ${ep.editorialTitle}`);
    let cursorSec = 0;
    const allCaptions: Caption[] = [];

    for (let i = 0; i < ep.scenes.length; i++) {
      const scene = ep.scenes[i];
      const wavPath = path.join(epVoiceDir, `${scene.id}.wav`);
      const metaPath = path.join(epVoiceDir, `${scene.id}.meta.json`);
      const relAudio = `assets/audio/voiceover/${ep.id.toLowerCase()}/${scene.id}.wav`;

      const cacheHash = crypto
        .createHash("sha256")
        .update(`${scene.dialogue}|${voice}|${lang}|${speed}`)
        .digest("hex");

      let cacheValid = false;
      if (!force && fs.existsSync(wavPath) && fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8")) as { hash?: string };
        if (meta.hash === cacheHash && fs.statSync(wavPath).size > 8000) {
          cacheValid = true;
        }
      }

      if (cacheValid) {
        console.log(`  [cache] ${scene.id}`);
      } else {
        console.log(`  [arbotts:nina] ${scene.id}...`);
        const info = runLocalTts(scene.dialogue, wavPath);
        fs.writeFileSync(
          metaPath,
          JSON.stringify({ hash: cacheHash, ...info, generatedAt: new Date().toISOString() }, null, 2)
        );
      }

      const wav = readWavInfo(wavPath);
      const tailPadSec = i === ep.scenes.length - 1 ? 1.0 : 0.45;
      const sceneDurationSec = Number((wav.durationSec + tailPadSec).toFixed(2));
      const sceneFrames = Math.max(1, Math.round(sceneDurationSec * (ep.fps || 30)));

      scene.startSec = Number(cursorSec.toFixed(2));
      scene.endSec = Number((cursorSec + sceneDurationSec).toFixed(2));
      scene.audioFile = relAudio;
      scene.speechEnvelope = computeSpeechEnvelope(
        wav.samples,
        wav.sampleRate,
        ep.fps || 30,
        sceneFrames
      );

      const sceneCaps = buildIndonesianCaptionsFromDuration(
        scene.dialogue,
        Math.round(scene.startSec * 1000),
        Math.round(wav.durationSec * 1000)
      );
      allCaptions.push(...sceneCaps);
      cursorSec = scene.endSec;

      console.log(
        `    -> speech=${wav.durationSec.toFixed(2)}s | scene=${scene.startSec}s..${scene.endSec}s | env=${scene.speechEnvelope.length}f`
      );
    }

    ep.durationSec = Number((cursorSec + 0.3).toFixed(2));
    ep.captions = allCaptions;
    fs.writeFileSync(epPath, JSON.stringify(ep, null, 2));
    console.log(`  ✅ Updated ${file}: duration=${ep.durationSec}s, ${allCaptions.length} ID subtitle tokens`);
  }

  console.log("\n🎉 All 5 Season 2 episodes Indonesian Nina narration & speech envelopes generated!");
}

main();
