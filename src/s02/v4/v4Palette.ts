/**
 * Lalisya V4 Anatomical Constants & Color Palette
 * Derived from public/assets/MGS_Season2_CharacterKit/references/girl-turnaround.png
 */
export const V4_PALETTE = {
  outline: "#2B1B17",
  skin: "#F4B07A",
  skinLight: "#F9C498",
  skinShadow: "#D98D57",
  blush: "#F28B72",
  hairBase: "#4A2C23",
  hairDark: "#331B14",
  hairHighlight: "#734A3B",
  hairclip: "#F5B935",
  hairclipShadow: "#D99216",
  eyeIrisTop: "#4E291C",
  eyeIrisBot: "#2A130B",
  eyePupil: "#140805",
  sweater: "#0F5BB5",
  sweaterLight: "#2474CF",
  sweaterDark: "#0A4085",
  sweaterDeep: "#072D61",
  pants: "#1D253C",
  pantsLight: "#2A3554",
  pantsDark: "#121829",
  shoeCream: "#F7F3EA",
  shoeCreamShade: "#DFD7C8",
  mouthInner: "#7D292B",
  tongue: "#E06D73",
  teeth: "#FFFDF9",
} as const;

export type V4Expression =
  | "neutral"
  | "happy"
  | "curious"
  | "confused"
  | "thinking"
  | "surprised"
  | "excited"
  | "concerned"
  | "talking"
  | "laughing";

export type V4MouthShape =
  | "closed-smile"
  | "closed-neutral"
  | "open-aa"
  | "open-oh"
  | "open-ee-teeth"
  | "laugh-wide"
  | "curious-small"
  | "concerned-curve";
