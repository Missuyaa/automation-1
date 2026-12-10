import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const spaceGrotesk = loadSpaceGrotesk("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const inter = loadInter("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

const jetBrainsMono = loadJetBrainsMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  heading: spaceGrotesk.fontFamily,
  body: inter.fontFamily,
  mono: jetBrainsMono.fontFamily,
  subtitle: inter.fontFamily,
} as const;
