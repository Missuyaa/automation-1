import "dotenv/config";
import type { Caption } from "@remotion/captions";
import fs from "node:fs";
import path from "node:path";
import type { BilingualPhrase, EpisodeData } from "../src/types/episode";

const ROOT = process.cwd();
const EPISODES_DIR = path.join(ROOT, "content", "seasons", "s01");
const VOICE_PUBLIC_DIR = path.join(ROOT, "public", "assets", "audio", "voiceover");

type ProviderName = "elevenlabs" | "google-cloud-tts" | "local-tts" | "none";

interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

function detectProvider(): ProviderName {
  if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID) {
    return "elevenlabs";
  }
  if (
    process.env.GOOGLE_APPLICATION_CREDENTIALS &&
    fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)
  ) {
    return "google-cloud-tts";
  }
  if (process.env.LOCAL_TTS_COMMAND) {
    return "local-tts";
  }
  return "none";
}

/**
 * Maps each English spoken phrase to its exact [startMs, endMs] in ElevenLabs alignment,
 * then emits Indonesian translation Caption tokens split into readable <=7-word pages.
 */
function bilingualAlignmentToCaptions(
  alignment: ElevenLabsAlignment,
  phrases: BilingualPhrase[],
  sceneOffsetMs: number
): { captions: Caption[]; speechEndSec: number } {
  const { characters, character_start_times_seconds, character_end_times_seconds } =
    alignment;
  const fullEn = characters.join("");
  const lastEnd =
    character_end_times_seconds[character_end_times_seconds.length - 1] ?? 1.5;

  const captions: Caption[] = [];
  let searchFrom = 0;

  for (const phrase of phrases) {
    // Locate exact English phrase in the character array
    let idx = fullEn.indexOf(phrase.en, searchFrom);
    if (idx === -1) {
      // Fallback: search by first 12 chars
      const prefix = phrase.en.slice(0, 12);
      idx = fullEn.indexOf(prefix, searchFrom);
    }

    let phraseStartSec = 0;
    let phraseEndSec = lastEnd;

    if (idx !== -1) {
      const endIdx = Math.min(characters.length - 1, idx + phrase.en.length - 1);
      phraseStartSec = character_start_times_seconds[idx] ?? 0;
      phraseEndSec = character_end_times_seconds[endIdx] ?? lastEnd;
      searchFrom = endIdx + 1;
    }

    const pStartMs = Math.round(sceneOffsetMs + phraseStartSec * 1000);
    const pEndMs = Math.max(pStartMs + 400, Math.round(sceneOffsetMs + phraseEndSec * 1000));
    const totalPhraseMs = pEndMs - pStartMs;

    const idWords = phrase.id.trim().split(/\s+/).filter(Boolean);
    if (idWords.length === 0) continue;

    // Split long Indonesian translations into clean <=7-word sub-pages
    const maxWordsPerPage = 7;
    const totalChars = idWords.reduce((acc, w) => acc + w.length + 1, 0);
    let cursorMs = pStartMs;

    for (let i = 0; i < idWords.length; i++) {
      const w = idWords[i];
      const weight = (w.length + 1) / totalChars;
      const durMs = Math.max(90, Math.round(totalPhraseMs * weight));
      const wordEnd = i === idWords.length - 1 ? pEndMs : Math.min(pEndMs, cursorMs + durMs);

      const isPageEnd =
        i === idWords.length - 1 || (i + 1) % maxWordsPerPage === 0;
      const isPageStart = i % maxWordsPerPage === 0;

      captions.push({
        text: isPageStart ? w : ` ${w}`,
        startMs: cursorMs,
        endMs: wordEnd,
        timestampMs: Math.round((cursorMs + wordEnd) / 2),
        confidence: 1,
        ...(isPageEnd ? { pageBreakAfter: true } : {}),
      });
      cursorMs = wordEnd;
    }
  }

  return { captions, speechEndSec: Math.max(1.5, lastEnd) };
}

async function synthesizeElevenLabsWithTimestamps(
  text: string,
  mp3Path: string,
  alignPath: string
): Promise<ElevenLabsAlignment> {
  const apiKey = process.env.ELEVENLABS_API_KEY!;
  const voiceId = process.env.ELEVENLABS_VOICE_ID!;
  const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        language_code: "en",
        output_format: "mp3_44100_128",
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.75,
          style: 0.15,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`ElevenLabs API HTTP ${res.status}: ${errBody}`);
  }

  const data = (await res.json()) as {
    audio_base64: string;
    alignment?: ElevenLabsAlignment;
    normalized_alignment?: ElevenLabsAlignment;
  };

  fs.mkdirSync(path.dirname(mp3Path), { recursive: true });
  fs.writeFileSync(mp3Path, Buffer.from(data.audio_base64, "base64"));

  const alignment = data.alignment ?? data.normalized_alignment;
  if (!alignment) {
    throw new Error("ElevenLabs response missing alignment timestamps.");
  }
  fs.writeFileSync(alignPath, JSON.stringify(alignment, null, 2));
  return alignment;
}

async function main() {
  const provider = detectProvider();
  const force = process.argv.includes("--force");
  console.log(`🎙️ Bilingual Voice-Over Generator (EN Audio -> ID Captions) — Provider: ${provider}`);
  console.log(`   Model: ${process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2"} | language_code: en`);

  if (provider === "none") {
    console.warn("⚠️  No TTS provider configured in .env. Exiting.");
    process.exit(1);
  }

  const epFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => /^e0[1-5]\.json$/.test(f))
    .sort();

  for (const file of epFiles) {
    const epPath = path.join(EPISODES_DIR, file);
    const ep = JSON.parse(fs.readFileSync(epPath, "utf-8")) as EpisodeData;
    const epVoiceDir = path.join(VOICE_PUBLIC_DIR, ep.id.toLowerCase());

    console.log(`\n🎬 Processing ${ep.id} — ${ep.editorialTitle}`);
    let cursorSec = 0;
    const allCaptions: Caption[] = [];

    for (let i = 0; i < ep.scenes.length; i++) {
      const scene = ep.scenes[i];
      const spokenText = scene.voiceOverEn || scene.voiceOver;
      const phrases: BilingualPhrase[] =
        scene.phrases && scene.phrases.length > 0
          ? scene.phrases
          : [{ en: spokenText, id: scene.voiceOver }];

      const mp3Path = path.join(epVoiceDir, `${scene.id}.mp3`);
      const alignPath = path.join(epVoiceDir, `${scene.id}.alignment.json`);
      const relAudio = `assets/audio/voiceover/${ep.id.toLowerCase()}/${scene.id}.mp3`;

      let alignment: ElevenLabsAlignment;
      const cached =
        !force &&
        fs.existsSync(mp3Path) &&
        fs.statSync(mp3Path).size > 2000 &&
        fs.existsSync(alignPath);

      if (cached) {
        console.log(`  [cache] ${scene.id}`);
        alignment = JSON.parse(fs.readFileSync(alignPath, "utf-8")) as ElevenLabsAlignment;
      } else if (provider === "elevenlabs") {
        console.log(`  [elevenlabs:en] ${scene.id}...`);
        alignment = await synthesizeElevenLabsWithTimestamps(
          spokenText,
          mp3Path,
          alignPath
        );
      } else {
        throw new Error(`Provider ${provider} requires custom alignment handling.`);
      }

      const { captions, speechEndSec } = bilingualAlignmentToCaptions(
        alignment,
        phrases,
        Math.round(cursorSec * 1000)
      );

      const tailPadSec = i === ep.scenes.length - 1 ? 1.4 : 0.6;
      const sceneDurationSec = Number((speechEndSec + tailPadSec).toFixed(2));

      scene.startSec = Number(cursorSec.toFixed(2));
      scene.endSec = Number((cursorSec + sceneDurationSec).toFixed(2));
      scene.audioFile = relAudio;

      allCaptions.push(...captions);
      cursorSec = scene.endSec;
      console.log(
        `    -> EN speech=${speechEndSec.toFixed(2)}s | scene=${scene.startSec}s..${scene.endSec}s | ID tokens=${captions.length}`
      );
    }

    ep.durationSec = Number((cursorSec + 0.3).toFixed(2));
    ep.captions = allCaptions;
    fs.writeFileSync(epPath, JSON.stringify(ep, null, 2));
    console.log(
      `  ✅ Updated ${file}: duration=${ep.durationSec}s (spoken=${cursorSec.toFixed(2)}s), ${allCaptions.length} ID subtitle tokens`
    );
  }

  console.log("\n🎉 All 5 episodes English voice-over & Indonesian subtitle alignment complete!");
}

main().catch((err) => {
  console.error("❌ Voice-over generation failed:", err.message || err);
  process.exit(1);
});
