import fs from "node:fs";
import path from "node:path";

interface AssetManifestEntry {
  filename: string;
  localPath: string;
  originalSource: string;
  nasaId?: string;
  license: string;
  attribution: string;
  episodeUsage: string[];
  assetType: "image" | "audio-music" | "audio-sfx" | "font" | "svg";
  status: "downloaded" | "generated" | "fallback";
}

interface NasaTarget {
  query: string;
  destDir: string;
  filename: string;
  episodes: string[];
  fallbackLabel: string;
}

const ROOT = process.cwd();
const PUBLIC_ASSETS = path.join(ROOT, "public", "assets");

const NASA_TARGETS: NasaTarget[] = [
  {
    query: "Blue Marble Earth from space",
    destDir: "astronomy/earth",
    filename: "earth-blue-marble.jpg",
    episodes: ["S01E01", "S01E05"],
    fallbackLabel: "Earth",
  },
  {
    query: "Full Moon Lunar Reconnaissance Orbiter",
    destDir: "astronomy/moon",
    filename: "moon-lro.jpg",
    episodes: ["S01E01", "S01E02"],
    fallbackLabel: "Moon",
  },
  {
    query: "Sun Solar Dynamics Observatory",
    destDir: "astronomy/sun",
    filename: "sun-sdo.jpg",
    episodes: ["S01E03"],
    fallbackLabel: "Sun",
  },
  {
    query: "Venus Magellan globe",
    destDir: "astronomy/planets",
    filename: "venus-globe.jpg",
    episodes: ["S01E04"],
    fallbackLabel: "Venus",
  },
  {
    query: "Jupiter Hubble",
    destDir: "astronomy/planets",
    filename: "jupiter-hubble.jpg",
    episodes: ["S01E04"],
    fallbackLabel: "Jupiter",
  },
  {
    query: "Mercury MESSENGER",
    destDir: "astronomy/planets",
    filename: "mercury-messenger.jpg",
    episodes: ["S01E03", "S01E04"],
    fallbackLabel: "Mercury",
  },
  {
    query: "Milky Way Galaxy artist concept",
    destDir: "astronomy/galaxy",
    filename: "milky-way-artist-concept.jpg",
    episodes: ["S01E05"],
    fallbackLabel: "Milky Way (Ilustrasi)",
  },
];

async function fetchNasaImage(target: NasaTarget): Promise<AssetManifestEntry> {
  const outPath = path.join(PUBLIC_ASSETS, target.destDir, target.filename);
  const relPath = `assets/${target.destDir}/${target.filename}`;

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
    return {
      filename: target.filename,
      localPath: relPath,
      originalSource: `https://images.nasa.gov (query: ${target.query})`,
      license: "NASA Media Usage Guidelines (Public Domain / Educational Use)",
      attribution: "Credit: NASA",
      episodeUsage: target.episodes,
      assetType: "image",
      status: "downloaded",
    };
  }

  try {
    const searchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
      target.query
    )}&media_type=image&page_size=5`;
    const res = await fetch(searchUrl, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`NASA API HTTP ${res.status}`);
    const json = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{
            nasa_id?: string;
            title?: string;
            center?: string;
            photographer?: string;
          }>;
          links?: Array<{ href?: string; rel?: string }>;
        }>;
      };
    };

    const items = json.collection?.items ?? [];
    for (const item of items) {
      const thumbLink = item.links?.find((l) => l.href && l.href.endsWith(".jpg"))?.href;
      const meta = item.data?.[0];
      if (!thumbLink || !meta?.nasa_id) continue;

      // Prefer ~medium or ~orig/small jpg from NASA asset CDN
      const imgRes = await fetch(thumbLink, { signal: AbortSignal.timeout(20000) });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 5000) continue;

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, buf);

      const center = meta.center ? `NASA/${meta.center}` : "NASA";
      return {
        filename: target.filename,
        localPath: relPath,
        originalSource: `https://images.nasa.gov/details/${meta.nasa_id}`,
        nasaId: meta.nasa_id,
        license: "NASA Media Usage Guidelines (Public Domain / No Copyright)",
        attribution: `Image Credit: ${center} (${meta.nasa_id})`,
        episodeUsage: target.episodes,
        assetType: "image",
        status: "downloaded",
      };
    }
    throw new Error("No suitable image found in NASA API response");
  } catch (err) {
    console.warn(`[prepare-assets] NASA fetch fallback for ${target.filename}:`, (err as Error).message);
    return {
      filename: target.filename,
      localPath: relPath,
      originalSource: "Procedural Vector/Canvas Rendering (Local)",
      license: "Original Project Asset (CC0 / MIT)",
      attribution: "Fakta Semesta Procedural Astronomy Engine",
      episodeUsage: target.episodes,
      assetType: "svg",
      status: "fallback",
    };
  }
}

// ============================================================================
// Pure Node.js PCM WAV Synthesizer for Royalty-Free Documentary Music & SFX
// ============================================================================
function writeWavFile(filePath: string, samples: Float32Array, sampleRate = 44100) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-0.98, Math.min(0.98, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

function generateAmbientMusic(outPath: string) {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 100000) return;
  const sampleRate = 44100;
  const durationSec = 62;
  const totalSamples = sampleRate * durationSec;
  const samples = new Float32Array(totalSamples);

  // D minor cinematic progression: Dm9 -> Bbmaj7 -> Gm7 -> A7sus4
  const chords = [
    [73.42, 146.83, 220.0, 261.63, 329.63], // Dm9
    [58.27, 116.54, 174.61, 220.0, 293.66], // Bbmaj7
    [49.0, 146.83, 196.0, 233.08, 349.23], // Gm7
    [55.0, 110.0, 164.81, 220.0, 293.66], // Asus4/A
  ];

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.floor(t / 8) % chords.length;
    const nextChordIdx = (chordIdx + 1) % chords.length;
    const chordLocalT = t % 8;
    const crossfade = chordLocalT > 6.5 ? (chordLocalT - 6.5) / 1.5 : 0;

    let val = 0;
    const c1 = chords[chordIdx];
    const c2 = chords[nextChordIdx];

    for (let n = 0; n < c1.length; n++) {
      const f1 = c1[n];
      const f2 = c2[n];
      const detune = 1 + Math.sin(t * 0.25 + n) * 0.0015;
      const s1 =
        Math.sin(2 * Math.PI * f1 * detune * t) * 0.6 +
        Math.sin(2 * Math.PI * f1 * 2 * t) * 0.12;
      const s2 =
        Math.sin(2 * Math.PI * f2 * detune * t) * 0.6 +
        Math.sin(2 * Math.PI * f2 * 2 * t) * 0.12;
      const weight = n === 0 ? 0.35 : 0.15;
      val += ((1 - crossfade) * s1 + crossfade * s2) * weight;
    }

    // Subtle cosmic pulse
    const pulse = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.125 * t);
    // Smooth fade in (2s) and fade out (3s)
    const fadeIn = Math.min(1, t / 2.0);
    const fadeOut = Math.min(1, (durationSec - t) / 3.0);
    samples[i] = val * pulse * fadeIn * fadeOut * 0.35;
  }

  writeWavFile(outPath, samples, sampleRate);
}

function generateSfxAssets(sfxDir: string): AssetManifestEntry[] {
  const sr = 44100;
  const entries: AssetManifestEntry[] = [];

  const specs: Array<{
    name: string;
    duration: number;
    gen: (t: number, d: number) => number;
  }> = [
    {
      name: "whoosh.wav",
      duration: 0.9,
      gen: (t, d) => {
        const env = Math.sin((Math.PI * t) / d) ** 1.5;
        const sweep = Math.sin(2 * Math.PI * (90 + 260 * (t / d)) * t);
        const air = (Math.sin(t * 7919) * 43758.5453) % 1;
        return env * (sweep * 0.35 + air * 0.25) * 0.5;
      },
    },
    {
      name: "data-reveal.wav",
      duration: 0.75,
      gen: (t, d) => {
        const env = Math.exp(-t * 6.5) * Math.min(1, t / 0.01);
        const tone1 = Math.sin(2 * Math.PI * 587.33 * t);
        const tone2 = Math.sin(2 * Math.PI * 880.0 * t);
        return env * (tone1 * 0.5 + tone2 * 0.4) * 0.45 * (1 - t / d);
      },
    },
    {
      name: "impact.wav",
      duration: 1.2,
      gen: (t) => {
        const env = Math.exp(-t * 3.8) * Math.min(1, t / 0.008);
        const freq = 110 * Math.exp(-t * 3.5) + 38;
        return env * Math.sin(2 * Math.PI * freq * t) * 0.65;
      },
    },
    {
      name: "interface.wav",
      duration: 0.3,
      gen: (t) => {
        const env = Math.exp(-t * 18) * Math.min(1, t / 0.004);
        return env * (Math.sin(2 * Math.PI * 1046.5 * t) * 0.6 + Math.sin(2 * Math.PI * 1567.98 * t) * 0.3) * 0.4;
      },
    },
    {
      name: "riser.wav",
      duration: 2.5,
      gen: (t, d) => {
        const p = t / d;
        const env = p * p * Math.min(1, (d - t) / 0.15);
        const f = 110 + p * 330;
        return env * (Math.sin(2 * Math.PI * f * t) * 0.5 + Math.sin(2 * Math.PI * f * 1.5 * t) * 0.25) * 0.45;
      },
    },
    {
      name: "final-transition.wav",
      duration: 1.8,
      gen: (t, d) => {
        const env = Math.exp(-t * 2.2) * Math.min(1, t / 0.02) * Math.min(1, (d - t) / 0.1);
        const chord =
          Math.sin(2 * Math.PI * 146.83 * t) * 0.4 +
          Math.sin(2 * Math.PI * 220.0 * t) * 0.35 +
          Math.sin(2 * Math.PI * 293.66 * t) * 0.25;
        return env * chord * 0.5;
      },
    },
  ];

  for (const s of specs) {
    const outPath = path.join(sfxDir, s.name);
    if (!fs.existsSync(outPath)) {
      const count = Math.floor(sr * s.duration);
      const buf = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        buf[i] = s.gen(i / sr, s.duration);
      }
      writeWavFile(outPath, buf, sr);
    }
    entries.push({
      filename: s.name,
      localPath: `assets/audio/sfx/${s.name}`,
      originalSource: "Original Procedural Web/PCM Synthesis (Fakta Semesta)",
      license: "Original Project Asset (Royalty-Free)",
      attribution: "Audio SFX: Fakta Semesta Procedural Synth",
      episodeUsage: ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"],
      assetType: "audio-sfx",
      status: "generated",
    });
  }

  return entries;
}

async function main() {
  console.log("🚀 Preparing Season 1 assets...");
  const manifest: AssetManifestEntry[] = [];

  for (const target of NASA_TARGETS) {
    const entry = await fetchNasaImage(target);
    manifest.push(entry);
    console.log(`  [${entry.status}] ${entry.localPath} (${entry.attribution})`);
  }

  const musicPath = path.join(PUBLIC_ASSETS, "audio", "music", "ambient-documentary.wav");
  generateAmbientMusic(musicPath);
  manifest.push({
    filename: "ambient-documentary.wav",
    localPath: "assets/audio/music/ambient-documentary.wav",
    originalSource: "Original Procedural Ambient Synthesis (Fakta Semesta)",
    license: "Original Project Asset (Royalty-Free)",
    attribution: "Music: Fakta Semesta Original Ambient Score",
    episodeUsage: ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"],
    assetType: "audio-music",
    status: "generated",
  });
  console.log("  [generated] assets/audio/music/ambient-documentary.wav");

  const sfxEntries = generateSfxAssets(path.join(PUBLIC_ASSETS, "audio", "sfx"));
  manifest.push(...sfxEntries);
  console.log(`  [generated] ${sfxEntries.length} SFX files`);

  manifest.push(
    {
      filename: "SpaceGrotesk-Bold",
      localPath: "@remotion/google-fonts/SpaceGrotesk",
      originalSource: "Google Fonts (Space Grotesk)",
      license: "SIL Open Font License 1.1",
      attribution: "Typography: Space Grotesk (Google Fonts)",
      episodeUsage: ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"],
      assetType: "font",
      status: "downloaded",
    },
    {
      filename: "Inter-Medium-Bold",
      localPath: "@remotion/google-fonts/Inter",
      originalSource: "Google Fonts (Inter)",
      license: "SIL Open Font License 1.1",
      attribution: "Typography: Inter (Google Fonts)",
      episodeUsage: ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"],
      assetType: "font",
      status: "downloaded",
    },
    {
      filename: "JetBrainsMono",
      localPath: "@remotion/google-fonts/JetBrainsMono",
      originalSource: "Google Fonts (JetBrains Mono)",
      license: "SIL Open Font License 1.1",
      attribution: "Typography: JetBrains Mono (Google Fonts)",
      episodeUsage: ["S01E01", "S01E02", "S01E03", "S01E04", "S01E05"],
      assetType: "font",
      status: "downloaded",
    }
  );

  const manifestPath = path.join(PUBLIC_ASSETS, "asset-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify({ generatedAt: new Date().toISOString(), assets: manifest }, null, 2));
  console.log(`✅ Asset manifest saved to ${manifestPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
