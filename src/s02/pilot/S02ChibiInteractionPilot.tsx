import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Environment2D } from "../../shared/environments/Environment2D";
import {
  ChibiCharacter,
  ChibiSmartphone,
  interpolateChibiPose,
  type ChibiPoseState,
} from "../../shared/chibi/ChibiCharacters";
import {
  findActiveBeat,
  getCameraTransform,
  type InteractionBeat,
} from "../../shared/chibi/InteractionTimeline";
import pilotAudioMeta from "./pilotAudioMeta.json";

// Exact measured durations (seconds)
const D_REC = pilotAudioMeta.recordingOriginal.durationSec; // 2.475
const D_PHONE = pilotAudioMeta.recordingPhone.durationSec; // 2.475
const D_SURP = pilotAudioMeta.lalisyaSurprised.durationSec; // 2.752
const D_REQ = pilotAudioMeta.raraRequest.durationSec; // 1.544
const D_RESP = pilotAudioMeta.raraResponse.durationSec; // 3.158
const D_CATCH = pilotAudioMeta.catchphrase.durationSec; // 2.831

// Chronological timeline (no rushed or overlapping speech)
const T0 = 0;
const T1_REC = 0.55; // Shot 1: Lalisya records "Halo semuanya, kenalin aku Lalisya!"
const T2_TAP_PLAY = Number((T1_REC + D_REC + 0.15).toFixed(3));
const T2_PLAYBACK = Number((T2_TAP_PLAY + 0.45).toFixed(3)); // Shot 2a: Lalisya listens to phone playback
const T2_SURPRISED = Number((T2_PLAYBACK + D_PHONE + 0.2).toFixed(3)); // Shot 2b: Lalisya reacts with surprise
const T3_RARA_REQ = Number((T2_SURPRISED + D_SURP + 0.2).toFixed(3)); // Shot 3a: Rara asks for phone
const T3_HANDOVER = Number((T3_RARA_REQ + D_REQ + 0.15).toFixed(3)); // Shot 3b: Handover
const T4_RARA_TAP = Number((T3_HANDOVER + 1.1).toFixed(3)); // Shot 4a: Close-up Rara presses play
const T4_RARA_PLAY = Number((T4_RARA_TAP + 0.5).toFixed(3)); // Shot 4b: Close-up phone playback (silent characters!)
const T5_RARA_RESP = Number((T4_RARA_PLAY + D_PHONE + 0.25).toFixed(3)); // Shot 5: Rara responds
const T6_TURN = Number((T5_RARA_RESP + D_RESP + 0.2).toFixed(3)); // Shot 6a: Lalisya confused turn
const T6_CATCH = Number((T6_TURN + 0.65).toFixed(3)); // Shot 6b: Lalisya catchphrase
export const PILOT_DURATION_SEC = Number((T6_CATCH + D_CATCH + 0.2).toFixed(3));

export const PILOT_BEATS: InteractionBeat[] = [
  // Shot 1 — Recording
  {
    id: "shot1-press-rec",
    startSec: T0,
    endSec: T1_REC,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "none",
    dialogue: "",
    phoneMode: "idle",
    actorPose: "sitting_tap_phone",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "curious",
    reaction: "Lalisya presses record on her smartphone",
    cameraDirection: "medium_two_shot",
  },
  {
    id: "shot1-recording-speech",
    startSec: T1_REC,
    endSec: T2_TAP_PLAY,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "lalisya",
    dialogue: "Halo semuanya, kenalin aku Lalisya!",
    audioFile: "assets/audio/voiceover/s02-pilot/lalisya-recording-original.wav",
    audioOffsetSec: T1_REC,
    speechEnvelope: pilotAudioMeta.recordingOriginal.speechEnvelope,
    phoneMode: "recording",
    phoneAudioOffsetSec: T1_REC,
    phoneEnvelope: pilotAudioMeta.recordingOriginal.speechEnvelope,
    actorPose: "sitting_phone_hold",
    targetPose: "sitting_listen_look_left",
    actorExpression: "happy",
    targetExpression: "curious",
    reaction: "Lalisya records her voice on the smartphone",
    cameraDirection: "closeup_lalisya_phone",
  },

  // Shot 2 — Listening and surprise
  {
    id: "shot2-press-play",
    startSec: T2_TAP_PLAY,
    endSec: T2_PLAYBACK,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "none",
    dialogue: "",
    phoneMode: "idle",
    actorPose: "sitting_tap_phone",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "curious",
    reaction: "Lalisya taps play to listen to her recording",
    cameraDirection: "closeup_lalisya_phone",
  },
  {
    id: "shot2-listen-playback",
    startSec: T2_PLAYBACK,
    endSec: T2_SURPRISED,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "none",
    dialogue: "[Rekaman HP] \"Halo semuanya, kenalin aku Lalisya!\"",
    phoneMode: "playing",
    phoneAudioFile: "assets/audio/voiceover/s02-pilot/lalisya-recording-phone.wav",
    phoneAudioOffsetSec: T2_PLAYBACK,
    phoneEnvelope: pilotAudioMeta.recordingPhone.speechEnvelope,
    actorPose: "sitting_phone_hold",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "curious",
    reaction: "Lalisya listens silently to the phone recording",
    cameraDirection: "closeup_lalisya_phone",
  },
  {
    id: "shot2-surprised-reaction",
    startSec: T2_SURPRISED,
    endSec: T3_RARA_REQ,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "lalisya",
    dialogue: "Loh, kok suaraku kedengerannya beda banget?",
    audioFile: "assets/audio/voiceover/s02-pilot/lalisya-reaction-surprised.wav",
    audioOffsetSec: T2_SURPRISED,
    speechEnvelope: pilotAudioMeta.lalisyaSurprised.speechEnvelope,
    phoneMode: "idle",
    actorPose: "sitting_surprised",
    targetPose: "sitting_listen_look_left",
    actorExpression: "surprised",
    targetExpression: "curious",
    reaction: "Lalisya reacts with surprise after hearing the recording",
    cameraDirection: "closeup_lalisya_phone",
  },

  // Shot 3 — Smartphone handover
  {
    id: "shot3-rara-asks",
    startSec: T3_RARA_REQ,
    endSec: T3_HANDOVER,
    actor: "rara",
    target: "lalisya",
    prop: "smartphone",
    propOwner: "lalisya",
    speaker: "rara",
    dialogue: "Coba sini aku dengerin.",
    audioFile: "assets/audio/voiceover/s02-pilot/rara-request-phone.wav",
    audioOffsetSec: T3_RARA_REQ,
    speechEnvelope: pilotAudioMeta.raraRequest.speechEnvelope,
    phoneMode: "idle",
    actorPose: "sitting_listen_look_left",
    targetPose: "sitting_phone_hold",
    actorExpression: "curious",
    targetExpression: "confused",
    reaction: "Rara looks at Lalisya and asks to listen",
    cameraDirection: "medium_two_shot",
  },
  {
    id: "shot3-handover",
    startSec: T3_HANDOVER,
    endSec: T4_RARA_TAP,
    actor: "lalisya",
    target: "rara",
    prop: "smartphone",
    propOwner: "handoff_to_rara",
    speaker: "none",
    dialogue: "",
    phoneMode: "idle",
    actorPose: "sitting_handing_phone",
    targetPose: "sitting_receiving_phone",
    actorExpression: "confused",
    targetExpression: "curious",
    reaction: "Lalisya hands the smartphone to Rara",
    cameraDirection: "closeup_handoff",
  },

  // Shot 4 — Smartphone close-up (Rara presses play & replays exact recording silently)
  {
    id: "shot4-rara-tap-play",
    startSec: T4_RARA_TAP,
    endSec: T4_RARA_PLAY,
    actor: "rara",
    target: "lalisya",
    prop: "smartphone",
    propOwner: "rara",
    speaker: "none",
    dialogue: "",
    phoneMode: "idle",
    actorPose: "sitting_tap_phone",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "curious",
    reaction: "Rara presses play on the smartphone",
    cameraDirection: "closeup_phone_rara",
  },
  {
    id: "shot4-rara-playback",
    startSec: T4_RARA_PLAY,
    endSec: T5_RARA_RESP,
    actor: "rara",
    target: "lalisya",
    prop: "smartphone",
    propOwner: "rara",
    speaker: "none", // Both characters stay completely silent during playback!
    dialogue: "[Rekaman HP] \"Halo semuanya, kenalin aku Lalisya!\"",
    phoneMode: "playing",
    phoneAudioFile: "assets/audio/voiceover/s02-pilot/lalisya-recording-phone.wav",
    phoneAudioOffsetSec: T4_RARA_PLAY,
    phoneEnvelope: pilotAudioMeta.recordingPhone.speechEnvelope,
    actorPose: "sitting_phone_hold",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "curious",
    reaction: "Phone replays Lalisya's recording while both characters listen",
    cameraDirection: "closeup_phone_rara",
  },

  // Shot 5 — Rara responds (only after phone recording completely finishes)
  {
    id: "shot5-rara-responds",
    startSec: T5_RARA_RESP,
    endSec: T6_TURN,
    actor: "rara",
    target: "lalisya",
    prop: "smartphone",
    propOwner: "rara",
    speaker: "rara",
    dialogue: "Loh, di telingaku suaramu memang kayak gitu kok!",
    audioFile: "assets/audio/voiceover/s02-pilot/rara-response.wav",
    audioOffsetSec: T5_RARA_RESP,
    speechEnvelope: pilotAudioMeta.raraResponse.speechEnvelope,
    phoneMode: "idle",
    actorPose: "sitting_explain_phone",
    targetPose: "sitting_confused_turn",
    actorExpression: "happy",
    targetExpression: "confused",
    reaction: "Rara looks at Lalisya and responds; Lalisya looks confused",
    cameraDirection: "medium_two_shot",
  },

  // Shot 6 — Channel catchphrase
  {
    id: "shot6-confused-turn",
    startSec: T6_TURN,
    endSec: T6_CATCH,
    actor: "lalisya",
    target: "camera",
    prop: "none",
    propOwner: "rara",
    speaker: "none",
    dialogue: "",
    phoneMode: "idle",
    actorPose: "sitting_confused_turn",
    targetPose: "sitting_listen_look_left",
    actorExpression: "confused",
    targetExpression: "curious",
    reaction: "Lalisya looks confused and turns to face the audience",
    cameraDirection: "closeup_lalisya_camera",
  },
  {
    id: "shot6-catchphrase",
    startSec: T6_CATCH,
    endSec: PILOT_DURATION_SEC,
    actor: "lalisya",
    target: "camera",
    prop: "none",
    propOwner: "rara",
    speaker: "lalisya",
    dialogue: "Maksudnya gimana sih? Mari kita bahas!",
    audioFile: "assets/audio/voiceover/s02-pilot/pilot-3-catchphrase.wav",
    audioOffsetSec: T6_CATCH,
    speechEnvelope: pilotAudioMeta.catchphrase.speechEnvelope,
    phoneMode: "idle",
    actorPose: "sitting_catchphrase_camera",
    targetPose: "sitting_listen_look_left",
    actorExpression: "curious",
    targetExpression: "happy",
    reaction: "Lalisya faces the audience and delivers the catchphrase",
    cameraDirection: "closeup_lalisya_camera",
  },
];

const LALISYA_X = 395;
const LALISYA_Y = 1255;
const LALISYA_SCALE = 1.24;

const RARA_X = 685;
const RARA_Y = 1255;
const RARA_SCALE = 1.22;

function getEnvelopeSample(
  envelope: number[] | undefined,
  sec: number,
  offsetSec: number,
  fps: number
): number {
  if (!envelope || envelope.length === 0) return 0;
  const idx = Math.max(0, Math.floor((sec - offsetSec) * fps));
  return envelope[Math.min(idx, envelope.length - 1)] ?? 0;
}

export const S02ChibiInteractionPilot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const beatIndex = Math.max(
    0,
    PILOT_BEATS.findIndex((b) => sec >= b.startSec && sec < b.endSec)
  );
  const activeBeat =
    beatIndex >= 0 ? PILOT_BEATS[beatIndex] : findActiveBeat(PILOT_BEATS, sec);
  const prevBeat = beatIndex > 0 ? PILOT_BEATS[beatIndex - 1] : activeBeat;

  // Smooth pose transition over 0.35s at the start of each beat
  const transitionT = Math.min(1, Math.max(0, (sec - activeBeat.startSec) / 0.35));

  // Camera smoothing
  const prevCam = getCameraTransform(prevBeat.cameraDirection);
  const currCam = getCameraTransform(activeBeat.cameraDirection);
  const camT = Math.min(1, Math.max(0, (sec - activeBeat.startSec) / 0.45));
  const camEase =
    camT < 0.5 ? 4 * camT * camT * camT : 1 - Math.pow(-2 * camT + 2, 3) / 2;
  const camScale = prevCam.scale + (currCam.scale - prevCam.scale) * camEase;
  const camX = prevCam.translateX + (currCam.translateX - prevCam.translateX) * camEase;
  const camY = prevCam.translateY + (currCam.translateY - prevCam.translateY) * camEase;

  const getPosesForBeat = (b: InteractionBeat) => {
    const lalisyaPose =
      b.actor === "lalisya"
        ? b.actorPose
        : b.target === "lalisya" && b.targetPose
        ? b.targetPose
        : "sitting_listen_look_left";
    const raraPose =
      b.actor === "rara"
        ? b.actorPose
        : b.target === "rara" && b.targetPose
        ? b.targetPose
        : "sitting_listen_look_left";
    return { lalisya: lalisyaPose, rara: raraPose };
  };

  const prevPoses = getPosesForBeat(prevBeat);
  const currPoses = getPosesForBeat(activeBeat);

  const lalisyaPoseState: ChibiPoseState = interpolateChibiPose(
    prevPoses.lalisya,
    currPoses.lalisya,
    transitionT
  );
  const raraPoseState: ChibiPoseState = interpolateChibiPose(
    prevPoses.rara,
    currPoses.rara,
    transitionT
  );

  // Ensure natural eye contact toward partner when listening
  if (activeBeat.id === "shot3-rara-asks" || activeBeat.id === "shot5-rara-responds") {
    lalisyaPoseState.lookX = interpolate(transitionT, [0, 1], [0.4, 0.78]);
    lalisyaPoseState.lookY = 0;
  }
  if (activeBeat.id === "shot4-rara-tap-play" || activeBeat.id === "shot4-rara-playback") {
    raraPoseState.lookX = -0.22;
    raraPoseState.lookY = 0.38;
  }

  const lalisyaExpr =
    activeBeat.actor === "lalisya"
      ? activeBeat.actorExpression
      : activeBeat.targetExpression || "curious";
  const raraExpr =
    activeBeat.actor === "rara"
      ? activeBeat.actorExpression
      : activeBeat.targetExpression || "curious";

  // Speaker-only lip-sync level (0 during phone playback!)
  const speechLevel =
    activeBeat.speaker !== "none"
      ? getEnvelopeSample(
          activeBeat.speechEnvelope,
          sec,
          activeBeat.audioOffsetSec ?? activeBeat.startSec,
          fps
        )
      : 0;

  // Phone UI state (recording / playing waveform, elapsed duration, progress)
  const phoneMode = activeBeat.phoneMode ?? "idle";
  const phoneAudioLevel =
    phoneMode !== "idle"
      ? getEnvelopeSample(
          activeBeat.phoneEnvelope,
          sec,
          activeBeat.phoneAudioOffsetSec ?? activeBeat.startSec,
          fps
        )
      : 0;
  const phoneTotalSec =
    phoneMode === "recording" ? D_REC : phoneMode === "playing" ? D_PHONE : 0;
  const phoneElapsedSec =
    phoneMode !== "idle"
      ? Math.min(
          phoneTotalSec,
          Math.max(0, sec - (activeBeat.phoneAudioOffsetSec ?? activeBeat.startSec))
        )
      : 0;
  const phoneProgress =
    phoneTotalSec > 0 ? Math.min(1, phoneElapsedSec / phoneTotalSec) : 0;

  // Handoff phone interpolation when propOwner === "handoff_to_rara"
  const handoffProgress =
    activeBeat.propOwner === "handoff_to_rara"
      ? Math.min(
          1,
          Math.max(0, (sec - activeBeat.startSec) / (activeBeat.endSec - activeBeat.startSec))
        )
      : 0;

  const lalisyaHandWorldX = LALISYA_X + lalisyaPoseState.rightArm.wristX * LALISYA_SCALE;
  const lalisyaHandWorldY = LALISYA_Y + (lalisyaPoseState.rightArm.wristY - 10) * LALISYA_SCALE;
  const raraHandWorldX = RARA_X + raraPoseState.leftArm.wristX * RARA_SCALE;
  const raraHandWorldY = RARA_Y + (raraPoseState.leftArm.wristY - 10) * RARA_SCALE;

  // Caption speaker label & border color
  const isPhoneCaption = activeBeat.dialogue.startsWith("[Rekaman HP]");
  const captionLabel = isPhoneCaption
    ? "Rekaman HP:"
    : activeBeat.speaker === "rara"
    ? "Rara:"
    : "Lalisya:";
  const captionAccent = isPhoneCaption
    ? "#38BDF8"
    : activeBeat.speaker === "rara"
    ? "#FBBF24"
    : "#60A5FA";

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF8F0" }}>
      {/* Character Dialogue Audio Tracks */}
      {PILOT_BEATS.filter((b) => b.audioFile).map((b) => {
        const fromFrame = Math.round((b.audioOffsetSec ?? b.startSec) * fps);
        const durFrames = Math.ceil((b.endSec - b.startSec) * fps) + 10;
        return (
          <Sequence key={b.id} from={fromFrame} durationInFrames={durFrames}>
            <Audio src={staticFile(b.audioFile!)} volume={1.0} />
          </Sequence>
        );
      })}

      {/* Diegetic Smartphone Playback Audio Tracks */}
      {PILOT_BEATS.filter((b) => b.phoneAudioFile).map((b) => {
        const fromFrame = Math.round((b.phoneAudioOffsetSec ?? b.startSec) * fps);
        const durFrames = Math.ceil((b.endSec - b.startSec) * fps) + 10;
        return (
          <Sequence key={`${b.id}-phone`} from={fromFrame} durationInFrames={durFrames}>
            <Audio src={staticFile(b.phoneAudioFile!)} volume={0.95} />
          </Sequence>
        );
      })}

      {/* Camera Viewport */}
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
          transformOrigin: "540px 1230px",
        }}
      >
        {/* Warm Detailed Cartoon Living Room Environment */}
        <Environment2D location="living-room" panX={camX * 0.04} />

        {/* Characters & Props SVG Stage */}
        <svg
          viewBox="0 0 1080 1920"
          width={1080}
          height={1920}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          {/* Lalisya sitting on left side of sofa */}
          <ChibiCharacter
            id="lalisya"
            x={LALISYA_X}
            y={LALISYA_Y}
            scale={LALISYA_SCALE}
            pose={lalisyaPoseState}
            expression={lalisyaExpr}
            frame={frame}
            isSpeaking={activeBeat.speaker === "lalisya"}
            speechLevel={activeBeat.speaker === "lalisya" ? speechLevel : 0}
            showPhoneInHand={activeBeat.propOwner === "lalisya" ? "left" : "none"}
            phoneMode={activeBeat.propOwner === "lalisya" ? phoneMode : "idle"}
            phoneProgress={phoneProgress}
            phoneElapsedSec={phoneElapsedSec}
            phoneTotalSec={phoneTotalSec}
            phoneAudioLevel={phoneAudioLevel}
          />

          {/* Rara sitting beside Lalisya on right side of sofa */}
          <ChibiCharacter
            id="rara"
            x={RARA_X}
            y={RARA_Y}
            scale={RARA_SCALE}
            pose={raraPoseState}
            expression={raraExpr}
            frame={frame}
            isSpeaking={activeBeat.speaker === "rara"}
            speechLevel={activeBeat.speaker === "rara" ? speechLevel : 0}
            showPhoneInHand={activeBeat.propOwner === "rara" ? "left" : "none"}
            phoneMode={activeBeat.propOwner === "rara" ? phoneMode : "idle"}
            phoneProgress={phoneProgress}
            phoneElapsedSec={phoneElapsedSec}
            phoneTotalSec={phoneTotalSec}
            phoneAudioLevel={phoneAudioLevel}
          />

          {/* Shared Smartphone during handoff between Lalisya's right hand & Rara's left hand */}
          {activeBeat.propOwner === "handoff_to_rara" && (
            <ChibiSmartphone
              x={interpolate(handoffProgress, [0, 1], [lalisyaHandWorldX, raraHandWorldX])}
              y={interpolate(handoffProgress, [0, 1], [lalisyaHandWorldY, raraHandWorldY])}
              rotationDeg={interpolate(handoffProgress, [0, 1], [12, -12])}
              mode="idle"
              frame={frame}
            />
          )}
        </svg>
      </AbsoluteFill>

      {/* Catchphrase Branded Header Pill (only during Shot 6b) */}
      {activeBeat.id === "shot6-catchphrase" && (
        <div
          style={{
            position: "absolute",
            top: 150,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #0F5BB5 0%, #1E88E5 100%)",
              color: "#FFFFFF",
              padding: "18px 40px",
              borderRadius: 999,
              fontFamily: "sans-serif",
              fontWeight: 800,
              fontSize: 40,
              boxShadow: "0 12px 30px rgba(15, 91, 181, 0.35)",
              border: "4px solid #F5C72E",
            }}
          >
            Maksudnya Gimana Sih?
          </div>
        </div>
      )}

      {/* Synchronized Indonesian Captions */}
      {activeBeat.dialogue && (
        <div
          style={{
            position: "absolute",
            bottom: 185,
            left: 64,
            right: 64,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              color: "#FFFFFF",
              padding: "20px 32px",
              borderRadius: 24,
              fontFamily: "sans-serif",
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.32,
              textAlign: "center",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.28)",
              border: `3px solid ${captionAccent}`,
            }}
          >
            <span style={{ color: captionAccent, marginRight: 10 }}>
              {captionLabel}
            </span>
            {isPhoneCaption
              ? activeBeat.dialogue.replace("[Rekaman HP] ", "")
              : activeBeat.dialogue}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
