import type { CharacterId } from "./types";

export interface SpeakerProfile {
  characterId: CharacterId;
  displayName: string;
  provider: "arbotts" | "future-approved";
  voiceTier: string;
  language: "id";
  speed: number;
  activeInSeason2: boolean;
  notes: string;
}

/**
 * Reusable speaker configuration for Season 2 and future seasons.
 * In Season 2, Nina is exclusively used for narration and Lalisya's voice.
 * Supporting characters (Bimo, Rara, Dito) react nonverbally unless a
 * distinct approved voice is configured.
 */
export const SEASON2_SPEAKERS: Record<CharacterId, SpeakerProfile> = {
  lalisya: {
    characterId: "lalisya",
    displayName: "Lalisya (Narator & Host)",
    provider: "arbotts",
    voiceTier: "nina",
    language: "id",
    speed: 0.97,
    activeInSeason2: true,
    notes: "Primary Indonesian storytelling voice via ArboTTS Nina (FP32 CPU).",
  },
  bimo: {
    characterId: "bimo",
    displayName: "Bimo",
    provider: "future-approved",
    voiceTier: "pending-child-boy-id",
    language: "id",
    speed: 1.0,
    activeInSeason2: false,
    notes: "Nonverbal reactions during Season 2; do not reuse Nina's identical voice.",
  },
  rara: {
    characterId: "rara",
    displayName: "Rara",
    provider: "future-approved",
    voiceTier: "pending-girl-analytical-id",
    language: "id",
    speed: 0.98,
    activeInSeason2: false,
    notes: "Nonverbal reactions during Season 2; do not reuse Nina's identical voice.",
  },
  dito: {
    characterId: "dito",
    displayName: "Dito",
    provider: "future-approved",
    voiceTier: "pending-boy-adventurous-id",
    language: "id",
    speed: 1.0,
    activeInSeason2: false,
    notes: "Nonverbal reactions during Season 2; do not reuse Nina's identical voice.",
  },
};
