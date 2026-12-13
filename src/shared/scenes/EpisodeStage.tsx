import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { buildBaselineCaptions } from "../../templates/captionsHelper";
import { ChibiCharacter, interpolateChibiPose, type HeldPropType } from "../chibi/ChibiCharacters";
import {
  computeContactWristTarget,
  evaluateContactPhase,
  type ContactInteractionSpec,
} from "../chibi/ContactInteraction";
import type { ChibiCharacterId, ChibiExpression, ChibiPoseId } from "../chibi/InteractionTimeline";
import { Environment2D, type StageLocation } from "../environments/Environment2D";
import { CameraRig, type CameraPerspective } from "./CameraRig";
import { PovE01Visual } from "../../s02/pov/PovE01Visuals";
import { PovE02Visual, S02E02PalmExerciseOverlay } from "../../s02/pov/PovE02Visuals";
import { PovE03Visual } from "../../s02/pov/PovE03Visuals";
import { PovE04Visual } from "../../s02/pov/PovE04Visuals";
import { PovE05Visual } from "../../s02/pov/PovE05Visuals";
import { S03Visual } from "../../s03/visuals/S03Visuals";
import { S03ObjectScene } from "../../s03/visuals/S03ObjectScenes";
import { KitchenSinkPov } from "../../s03/visuals/KitchenSinkPov";
import { SurfactantExplainer } from "../../s03/visuals/SurfactantExplainer";
import type { S02EpisodeData, S02Scene } from "../types/episode";

const STAND_Y = 1320;
const SOFA_Y = 1255;

function mapSceneActionToChibiPose(action: string, isSitting: boolean, heldProp?: string, isCatchphrase?: boolean, isLalisya?: boolean): ChibiPoseId {
  if (isCatchphrase && isLalisya) {
    return isSitting ? "sitting_catchphrase_camera" : "standing_point";
  }
  if (action === "coverEars") return "standing_cover_ears";
  if (isSitting) {
    if (action === "pressingPhone") return "sitting_tap_phone";
    if (action === "holdingPhone" || heldProp === "smartphone") return "sitting_phone_hold";
    if (action === "surprised") return "sitting_surprised";
    if (action === "thinking") return "sitting_confused_turn";
    return "sitting_listen_look_left";
  }
  if (action === "waving" || action === "wave") return "standing_wave";
  if (action === "pointing" || action === "point") return "standing_point";
  if (action === "thinking" || action === "examine") return "standing_think";
  if (action === "surprised") return "standing_surprised";
  if (action === "coverEars") return "standing_cover_ears";
  if (action === "holdingGlass" || action === "hold") return "standing_hold_prop";
  if (action === "drinking") return "standing_drink_glass";
  if (action === "gentleTickle") return "standing_tickle_other";
  if (action === "tickleReaction") return "standing_tickle_react";
  if (action === "selfTickle") return "standing_self_tickle";
  if (action === "handingObject" || action === "receiveObject") return "standing_hand_object";
  return "standing_idle";
}

function mapExpression(expr: string): ChibiExpression {
  if (expr === "curious" || expr === "surprised" || expr === "confused" || expr === "happy" || expr === "thinking") {
    return expr;
  }
  if (expr === "laughing") return "happy";
  return "neutral";
}

/**
 * 80% Third-Person / 20% First-Person & Scientific Hybrid Scene Renderer.
 * Ensures full-body characters, catchphrase gesture + branded transition, and beat-matched actions.
 */
export type SceneOverrideRenderer = (params: {
  episodeId: string;
  scene: S02Scene;
  sceneDurationFrames: number;
  speechEnergy: number;
}) => React.ReactNode | null;

const HybridSceneRenderer: React.FC<{
  episodeId: string;
  scene: S02Scene;
  sceneDurationFrames: number;
  renderSceneOverride?: SceneOverrideRenderer;
}> = ({ episodeId, scene, sceneDurationFrames, renderSceneOverride }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const panX = interpolate(frame, [0, Math.max(1, sceneDurationFrames)], [-16, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const audioDelayFrames = Math.round((scene.audioDelaySec ?? 0) * fps);
  const audioFrame = frame - audioDelayFrames;
  const speechEnergy =
    audioFrame >= 0 && scene.speechEnvelope && scene.speechEnvelope.length > 0
      ? scene.speechEnvelope[Math.min(audioFrame, scene.speechEnvelope.length - 1)] ?? 0
      : 0;

  const isCatchphrase = scene.id.endsWith("-catchphrase") || scene.dialogue.includes("Maksudnya gimana sih?");
  const isScienceOrExperiment =
    scene.educationalVisual !== "none" ||
    (scene.narrativeStage === "demonstration" && scene.camera === "demo");

  // 20% First-Person/Science vs 80% Third-Person Full-Body!
  const useScienceOverlay = isScienceOrExperiment && !isCatchphrase;
  const location: StageLocation = useScienceOverlay
    ? "visualization-space"
    : (scene.location as StageLocation);

  const perspective: CameraPerspective = useScienceOverlay
    ? "science"
    : scene.camera === "closeup"
      ? "supporting-closeup"
      : scene.camera === "establishing"
        ? "establishing"
        : "medium";

  // S03E02 Sink POV & Surfactant Explainer should NOT override the shared catchphrase opening
  const isSinkPov =
    !isCatchphrase &&
    episodeId === "S03E02" &&
    (scene.id === "s03e02-s1" || scene.id === "s03e02-s3" || scene.id === "s03e02-s4");

  const isSurfactantExplainer =
    !isCatchphrase &&
    episodeId === "S03E02" &&
    (scene.id === "s03e02-s6" || scene.id === "s03e02-s7" || scene.id === "s03e02-s8");

  const overrideNode = renderSceneOverride
    ? renderSceneOverride({ episodeId, scene, sceneDurationFrames, speechEnergy })
    : null;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {overrideNode ? (
        overrideNode
      ) : isSinkPov ? (
        <KitchenSinkPov
          stage={
            scene.id === "s03e02-s1"
              ? "s1_rinse_oily"
              : scene.id === "s03e02-s3"
              ? "s3_soap_and_scrub"
              : "s4_macro_rinse_clean"
          }
          sceneDurationFrames={sceneDurationFrames}
        />
      ) : isSurfactantExplainer ? (
        <SurfactantExplainer
          stage={
            scene.id === "s03e02-s6"
              ? "s6_mix"
              : scene.id === "s03e02-s7"
              ? "s7_macro"
              : "s8_rinse"
          }
          sceneDurationFrames={sceneDurationFrames}
        />
      ) : (
      <CameraRig perspective={perspective} durationFrames={sceneDurationFrames}>
        <Environment2D location={location} panX={panX} sceneId={scene.id} />

        {useScienceOverlay ? (
          episodeId.startsWith("S03") ? (
            <S03Visual episodeId={episodeId} sceneId={scene.id} sceneDurationFrames={sceneDurationFrames} />
          ) : episodeId === "S02E01" ? (
            <PovE01Visual sceneId={scene.id} speechEnergy={speechEnergy} sceneDurationFrames={sceneDurationFrames} />
          ) : episodeId === "S02E02" ? (
            <PovE02Visual sceneId={scene.id} sceneDurationFrames={sceneDurationFrames} />
          ) : episodeId === "S02E03" ? (
            <PovE03Visual sceneId={scene.id} />
          ) : episodeId === "S02E04" ? (
            <PovE04Visual sceneId={scene.id} />
          ) : (
            <PovE05Visual sceneId={scene.id} />
          )
        ) : (
          /* 80% Third-Person Full-Body Chibi Storytelling Stage */
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            {scene.characters.map((ch, idx) => {
              const isS03E02Handover = episodeId === "S03E02" && scene.id === "s03e02-s2";
              const baseCharX = isS03E02Handover
                ? ch.id === "lalisya"
                  ? 435
                  : ch.id === "bimo"
                  ? 635
                  : ch.x
                : ch.x;
              const charX =
                ch.moveToX !== undefined
                  ? interpolate(frame, [0, Math.max(1, sceneDurationFrames - 8)], [baseCharX, ch.moveToX], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : baseCharX;

              const isSitting = location === "living-room";
              const charY = isSitting ? SOFA_Y : STAND_Y;
              const charScale = ch.scale ?? 1.24;
              const localSec = frame / fps;
              const poseId = mapSceneActionToChibiPose(
                ch.action,
                isSitting,
                ch.heldProp,
                isCatchphrase,
                ch.id === "lalisya"
              );
              let poseState = interpolateChibiPose(poseId, poseId, 1);

              // Pilot opening gesture timing: confused turn (0..0.32s) -> catchphrase camera point (0.32s..end)
              if (isCatchphrase && isSitting && ch.id === "lalisya") {
                const turnBlend = interpolate(localSec, [0.05, 0.35], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                poseState = interpolateChibiPose(
                  "sitting_confused_turn",
                  "sitting_catchphrase_camera",
                  turnBlend
                );
              }

              // Coordinated two-character contact interaction (e.g., Bimo gently tickling Lalisya's forearm)
              const lalisyaPlacement = scene.characters.find((c) => c.id === "lalisya");
              let exprOverride = isCatchphrase && ch.id === "lalisya" ? "curious" : ch.expression;

              if (ch.action === "gentleTickle" && lalisyaPlacement) {
                const targetX = lalisyaPlacement.x;
                const targetScale = lalisyaPlacement.scale ?? 1.24;
                const spec: ContactInteractionSpec = {
                  actor: ch.id as ChibiCharacterId,
                  target: "lalisya",
                  actingHand: "left",
                  targetPart: "forearm",
                  targetLocalOffset: { x: 40, y: -26 },
                  approachSec: 0.15,
                  contactStartSec: 0.6,
                  contactEndSec: Math.max(1.8, sceneDurationFrames / fps - 0.5),
                  releaseSec: Math.max(2.1, sceneDurationFrames / fps - 0.15),
                  targetReaction: "laugh",
                };
                const phase = evaluateContactPhase(localSec, spec, frame);
                const targetWrist = computeContactWristTarget({
                  actorX: charX,
                  actorY: charY,
                  actorScale: charScale,
                  targetX,
                  targetY: charY,
                  targetScale,
                  targetLocalOffset: spec.targetLocalOffset,
                  fingertipOffset: { x: -12, y: -6 },
                });
                const restWristX = -36;
                const restWristY = 8;
                poseState.leftArm = {
                  elbowX: -54,
                  elbowY: -26,
                  wristX:
                    restWristX +
                    (targetWrist.wristX - restWristX) * phase.blend +
                    phase.oscillation * 5,
                  wristY:
                    restWristY +
                    (targetWrist.wristY - restWristY) * phase.blend +
                    phase.oscillation * 4,
                  handPose: phase.blend > 0.25 ? "tickleTouch" : "relaxed",
                  handAngle: -28 * phase.blend,
                  inFrontOfTorso: true,
                };
              }

              // Lalisya reacts ONLY after contact occurs in tickling scenes
              if (ch.id === "lalisya" && ch.action === "tickleReaction") {
                const hasPartnerTickling = scene.characters.some((c) => c.action === "gentleTickle");
                if (hasPartnerTickling && localSec < 0.75) {
                  // Before contact: relaxed anticipation
                  const prePose = interpolateChibiPose("standing_idle", "standing_idle", 1);
                  poseState.leftArm = prePose.leftArm;
                  poseState.rightArm = prePose.rightArm;
                  poseState.headTiltDeg = 0;
                  exprOverride = "curious";
                } else {
                  poseState.headTiltDeg = -8 + Math.sin(frame * 0.45) * 3;
                }
              }

              if (episodeId === "S02E02" && scene.id === "s02e02-s3" && ch.id === "lalisya") {
                if (localSec >= 4.4 && localSec < 5.8) {
                  exprOverride = "confused";
                  poseState = interpolateChibiPose("standing_idle", "standing_think", 0.65);
                } else {
                  exprOverride = "curious";
                }
              }

              // Self-tickle: gentle repeated fingertip motion along own left forearm
              if (ch.action === "selfTickle") {
                const wiggle = Math.sin(frame * 0.5) * 6;
                poseState.rightArm.wristX = -14 + wiggle;
                poseState.rightArm.wristY = -28 + Math.abs(wiggle) * 0.4;
              }

              if (episodeId === "S03E01" && scene.id === "s03e01-s1" && ch.id === "lalisya") {
                // Point downward toward the wet patch on the foreground table after 2.2s
                if (localSec >= 2.2) {
                  poseState.rightArm = {
                    elbowX: 54,
                    elbowY: -12,
                    wristX: 62,
                    wristY: 34,
                    handPose: "pointing",
                    handAngle: 142,
                    inFrontOfTorso: true,
                  };
                  poseState.lookX = 0.25;
                  poseState.lookY = 0.45;
                  exprOverride = "surprised";
                } else {
                  exprOverride = "curious";
                }
              }

              // Natural eye contact toward partner or camera
              if (ch.lookX !== undefined) {
                poseState.lookX = ch.lookX;
              } else if (isCatchphrase && ch.id === "lalisya") {
                poseState.lookX = 0;
              } else if (scene.characters.length > 1) {
                poseState.lookX = ch.id === "lalisya" ? 0.45 : -0.55;
              }

              // Only the speaking character performs speaking mouth movement!
              const isThisSpeaking = scene.speaker === ch.id && speechEnergy > 0.08;
              let propType = (ch.heldProp as HeldPropType | undefined) ?? "none";
              let propHand: "left" | "right" | "none" =
                propType !== "none" && propType !== "smartphone" ? "left" : "none";

              // S02E05 Finale: staggered friend smile -> turn -> open-hand wave
              if (episodeId === "S02E05" && scene.id === "s02e05-s6") {
                const waveStarts: Record<string, number> = {
                  lalisya: 0.35,
                  rara: 0.95,
                  dito: 1.2,
                  bimo: 1.45,
                };
                const startT = waveStarts[ch.id] ?? 1.0;
                const waveBlend = interpolate(localSec, [startT, startT + 0.35], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                poseState = interpolateChibiPose("standing_idle", "standing_wave", waveBlend);
                if (waveBlend > 0.25) {
                  poseState.rightArm = {
                    ...poseState.rightArm,
                    handPose: "wave",
                    handAngle:
                      poseState.rightArm.handAngle +
                      Math.sin((localSec - startT) * 5.2) * 14 * waveBlend,
                  };
                }
                if (ch.id !== "lalisya" && localSec < startT) {
                  poseState.lookX = -0.38;
                  poseState.headTiltDeg = -3;
                } else {
                  poseState.lookX = 0;
                }
              }

              // S03E02 Shot 2: Three-quarter soap bottle handover (Lalisya holds -> Bimo grips -> Lalisya releases)
              if (isS03E02Handover) {
                const reachBlend = interpolate(localSec, [0, 0.85], [0.35, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const releaseBlend = interpolate(localSec, [1.95, 2.55], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const bimoPull = interpolate(localSec, [1.95, 2.65], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });

                if (ch.id === "lalisya") {
                  poseState = interpolateChibiPose("standing_idle", "standing_hand_object", 1);
                  poseState.lookX = 0.72;
                  poseState.leftArm = {
                    elbowX: 52,
                    elbowY: -20 + 6 * releaseBlend,
                    wristX: 78 - 22 * releaseBlend + 4 * reachBlend,
                    wristY: -32 + 18 * releaseBlend,
                    handPose: releaseBlend > 0.15 ? "openPalm" : "objectGrip",
                    handAngle: 18 - 12 * releaseBlend,
                    inFrontOfTorso: true,
                  };
                  propType = localSec < 1.95 ? "soap-bottle" : "none";
                  propHand = localSec < 1.95 ? "left" : "none";
                } else if (ch.id === "bimo") {
                  poseState = interpolateChibiPose("standing_idle", "standing_idle", 1);
                  poseState.lookX = -0.72;
                  const bimoReach = interpolate(localSec, [0, 0.95], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const bimoGrip = localSec >= 0.95;
                  poseState.rightArm = {
                    elbowX: -48 - 6 * bimoReach,
                    elbowY: -12 - 6 * bimoReach,
                    wristX: -50 - 34 * bimoReach + 20 * bimoPull,
                    wristY: -16 - 16 * bimoReach + 4 * bimoPull,
                    handPose: bimoGrip ? "objectGrip" : "openPalm",
                    handAngle: -16,
                    inFrontOfTorso: true,
                  };
                  propType = localSec >= 1.95 ? "soap-bottle" : "none";
                  propHand = localSec >= 1.95 ? "right" : "none";
                }
              }

              // S02E03 Shot 1: Rara extends blind-spot card toward Lalisya in the second half of the shot
              if (episodeId === "S02E03" && scene.id === "s02e03-s1" && ch.id === "rara") {
                const passBlend = interpolate(localSec, [4.2, 5.4], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                poseState.leftArm = {
                  ...poseState.leftArm,
                  wristX: poseState.leftArm.wristX - 28 * passBlend,
                  wristY: poseState.leftArm.wristY - 10 * passBlend,
                  handPose: "objectGrip",
                  inFrontOfTorso: true,
                };
              }

              const closeOneEye =
                episodeId === "S02E03" && scene.id === "s02e03-s2" && ch.id === "lalisya"
                  ? "left"
                  : "none";

              const shirtColors =
                episodeId === "S03E04" &&
                (scene.id === "s03e04-s1" || scene.id === "s03e04-s2" || scene.id === "s03e04-s3")
                  ? ch.id === "lalisya"
                    ? { top: "#1E293B", topDark: "#0F172A", topAccent: "#334155" }
                    : ch.id === "rara"
                    ? { top: "#F8FAFC", topDark: "#CBD5E1", topAccent: "#FFFFFF" }
                    : undefined
                  : undefined;

              return (
                <ChibiCharacter
                  key={`${ch.id}-${idx}`}
                  id={ch.id as ChibiCharacterId}
                  x={charX}
                  y={charY}
                  scale={charScale}
                  pose={poseState}
                  expression={mapExpression(exprOverride)}
                  frame={frame}
                  posture={isSitting ? "sitting" : "standing"}
                  closeOneEye={closeOneEye}
                  shirtColors={shirtColors}
                  isSpeaking={isThisSpeaking}
                  speechLevel={speechEnergy}
                  showPhoneInHand={propType === "smartphone" ? "left" : "none"}
                  heldProp={propType}
                  heldPropHand={propHand}
                />
              );
            })}
              {/* Foreground Interactive Object-State Animations for Season 3 */}
              {episodeId.startsWith("S03") && (
                <S03ObjectScene
                  episodeId={episodeId}
                  sceneId={scene.id}
                  sceneDurationFrames={sceneDurationFrames}
                />
              )}
          </svg>
        )}
      </CameraRig>
      )}
      {episodeId === "S02E02" && scene.id === "s02e02-s3" && <S02E02PalmExerciseOverlay />}

      {/* Branded Catchphrase Transition Banner */}
      {isCatchphrase ? (
        <div
          style={{
            position: "absolute",
            top: 260,
            left: 72,
            right: 72,
            padding: "24px 32px",
            borderRadius: 28,
            backgroundColor: "#0F5BB5",
            border: "4px solid #2B1B17",
            boxShadow: "0 16px 36px rgba(0,0,0,0.22)",
            textAlign: "center",
            zIndex: 55,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 900, color: "#FFD54F", fontFamily: "sans-serif" }}>
            Maksudnya Gimana Sih?
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#FFFFFF", marginTop: 6, fontFamily: "sans-serif" }}>
            Mari kita bahas!
          </div>
        </div>
      ) : null}

      {/* Top Episode Pill */}
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          zIndex: 45,
        }}
      >
        <div
          style={{
            padding: "7px 20px",
            borderRadius: 999,
            backgroundColor: "#0F5BB5",
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: 800,
            fontFamily: "sans-serif",
            border: "2px solid #2B1B17",
          }}
        >
          MAKSUDNYA GIMANA SIH • {episodeId}
        </div>
        {scene.onScreenTitle && !isCatchphrase ? (
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(255, 253, 248, 0.94)",
              border: "3px solid #2B1B17",
              boxShadow: "0 10px 22px rgba(0,0,0,0.14)",
              fontSize: 29,
              fontWeight: 800,
              color: "#1E293B",
              fontFamily: "sans-serif",
              textAlign: "center",
              maxWidth: 940,
            }}
          >
            {scene.onScreenTitle}
          </div>
        ) : null}
      </div>

      {scene.audioFile ? (
        <Sequence from={Math.max(0, audioDelayFrames)}>
          <Audio src={staticFile(scene.audioFile)} volume={1.0} />
        </Sequence>
      ) : null}

      {scene.sfxCues?.map((cue, idx) => (
        <Sequence key={idx} from={Math.max(0, Math.round(cue.offsetSec * fps))}>
          <Audio src={staticFile(`assets/audio/sfx/${cue.sfx}.wav`)} volume={cue.volume ?? 0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const CaptionsOverlay: React.FC<{ episode: S02EpisodeData }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const captions = useMemo(() => {
    if (episode.captions && episode.captions.length > 0) return episode.captions;
    return buildBaselineCaptions({
      ...(episode as unknown as Parameters<typeof buildBaselineCaptions>[0]),
      scenes: episode.scenes.map((s) => ({
        ...s,
        type: "explanation",
        voiceOver: s.dialogue,
        visualNotes: "",
      })),
    });
  }, [episode]);

  const pages = useMemo(() => {
    const result: Array<{ startMs: number; endMs: number; tokens: typeof captions }> = [];
    let chunk: typeof captions = [];
    for (let i = 0; i < captions.length; i++) {
      chunk.push(captions[i]);
      if (captions[i].pageBreakAfter || chunk.length >= 7 || i === captions.length - 1) {
        result.push({
          startMs: chunk[0].startMs,
          endMs: chunk[chunk.length - 1].endMs,
          tokens: chunk,
        });
        chunk = [];
      }
    }
    return result;
  }, [captions]);

  const activePage = pages.find((p) => currentMs >= p.startMs && currentMs <= p.endMs);
  if (!activePage) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 200,
        left: 52,
        right: 52,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.90)",
          border: "3px solid #FFFFFF",
          borderRadius: 24,
          padding: "16px 26px",
          maxWidth: 940,
          textAlign: "center",
          boxShadow: "0 14px 32px rgba(0,0,0,0.34)",
          fontFamily: "sans-serif",
          fontSize: 38,
          fontWeight: 800,
          lineHeight: 1.32,
        }}
      >
        {activePage.tokens.map((tok, i) => {
          const isCurrent = currentMs >= tok.startMs && currentMs <= tok.endMs;
          return (
            <span key={i} style={{ color: isCurrent ? "#FFD54F" : "#FFFFFF" }}>
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const EpisodeStage: React.FC<{
  episode: S02EpisodeData;
  renderSceneOverride?: SceneOverrideRenderer;
}> = ({ episode, renderSceneOverride }) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <Audio src={staticFile("assets/audio/music/ambient-documentary.wav")} volume={0.055} loop />

      {episode.scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const durationInFrames = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <HybridSceneRenderer
              episodeId={episode.id}
              scene={scene}
              sceneDurationFrames={durationInFrames}
              renderSceneOverride={renderSceneOverride}
            />
          </Sequence>
        );
      })}

      <CaptionsOverlay episode={episode} />
    </AbsoluteFill>
  );
};
