export type ChibiCharacterId = "lalisya" | "rara" | "dito" | "bimo";

export type ChibiExpression =
  | "neutral"
  | "curious"
  | "surprised"
  | "confused"
  | "happy"
  | "thinking";

export type ChibiPoseId =
  | "sitting_phone_hold"
  | "sitting_tap_phone"
  | "sitting_surprised"
  | "sitting_handing_phone"
  | "sitting_receiving_phone"
  | "sitting_listen_look_left"
  | "sitting_explain_phone"
  | "sitting_confused_turn"
  | "sitting_catchphrase_camera"
  | "standing_idle"
  | "standing_wave"
  | "standing_point"
  | "standing_think"
  | "standing_surprised"
  | "standing_cover_ears"
  | "standing_hold_prop"
  | "standing_drink_glass"
  | "standing_tickle_other"
  | "standing_tickle_react"
  | "standing_self_tickle"
  | "standing_hand_object";

export type CameraDirection =
  | "medium_two_shot"
  | "closeup_lalisya_phone"
  | "closeup_handoff"
  | "closeup_phone_rara"
  | "closeup_rara_reply"
  | "closeup_lalisya_camera";

export type PropOwner = "lalisya" | "handoff_to_rara" | "rara" | "none";

export interface InteractionBeat {
  id: string;
  startSec: number;
  endSec: number;
  actor: ChibiCharacterId;
  target: ChibiCharacterId | "camera";
  prop: "smartphone" | "none";
  propOwner: PropOwner;
  speaker: ChibiCharacterId | "none";
  dialogue: string;
  audioFile?: string;
  audioOffsetSec?: number;
  speechEnvelope?: number[];
  phoneMode?: "idle" | "recording" | "playing";
  phoneAudioFile?: string;
  phoneAudioOffsetSec?: number;
  phoneEnvelope?: number[];
  actorPose: ChibiPoseId;
  targetPose?: ChibiPoseId;
  actorExpression: ChibiExpression;
  targetExpression?: ChibiExpression;
  reaction: string;
  cameraDirection: CameraDirection;
}

export interface CameraTransform {
  scale: number;
  translateX: number;
  translateY: number;
}

export function getCameraTransform(direction: CameraDirection): CameraTransform {
  switch (direction) {
    case "medium_two_shot":
      return { scale: 1.24, translateX: 0, translateY: -65 };
    case "closeup_lalisya_phone":
      return { scale: 1.62, translateX: 165, translateY: -30 };
    case "closeup_handoff":
      return { scale: 1.52, translateX: 0, translateY: -25 };
    case "closeup_phone_rara":
      return { scale: 2.35, translateX: -270, translateY: -105 };
    case "closeup_rara_reply":
      return { scale: 1.58, translateX: -165, translateY: -30 };
    case "closeup_lalisya_camera":
      return { scale: 1.72, translateX: 185, translateY: -15 };
  }
}

export function findActiveBeat(beats: InteractionBeat[], sec: number): InteractionBeat {
  for (const beat of beats) {
    if (sec >= beat.startSec && sec < beat.endSec) {
      return beat;
    }
  }
  return beats[beats.length - 1];
}
