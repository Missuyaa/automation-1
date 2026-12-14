import React, { useEffect, useMemo, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SnappyCaptions } from "../components/SnappyCaptions";
import { lerpCameraPose, setCameraPose } from "../engine/CameraRig";
import { S06E02SH01 } from "../scenes/S06E02SH01";
import type { S06EpisodeData, S06ShotData } from "../types";
import { createS06E02World, type S06E02World } from "../three/S06E02World";

export type S06E02WhatsAppProps = {
  episode: S06EpisodeData;
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function uploadPos(t: number): [number, number, number] {
  // Smooth path from Sender (-2.2, 0.85, 0) up to Media Storage (0, 2.65, -1.0)
  const k = Math.max(0, Math.min(1, t));
  return [lerp(-2.2, 0, k), lerp(0.85, 2.65, k), lerp(0, -1.0, k)];
}

function downloadPos(t: number): [number, number, number] {
  // Smooth path from Media Storage (0, 2.65, -1.0) down to Receiver (+2.2, 0.85, 0)
  const k = Math.max(0, Math.min(1, t));
  return [lerp(0, 2.2, k), lerp(2.65, 0.85, k), lerp(-1.0, 0, k)];
}

function renderS06E02Shot(world: S06E02World, shot: S06ShotData, f: number) {
  const dur = shot.durationFrames;
  const p = Math.max(0, Math.min(1, f / Math.max(1, dur - 1)));
  const spinnerDeg = (f * 12) % 360;

  // Reset defaults
  world.roomGroup.visible = false;
  world.packetGroup.visible = false;
  world.signalBarsGroup.visible = false;
  world.portalRing.visible = false;
  world.extraChatCard.visible = false;
  world.pointerCard.visible = false;
  world.stallRing.visible = false;
  world.catRevealPlane.visible = false;
  world.photoBoxLidL.rotation.z = 0;
  world.photoBoxLidR.rotation.z = 0;
  world.photoBoxLidL.position.set(-0.19, 0.38, 0);
  world.photoBoxLidR.position.set(0.19, 0.38, 0);
  world.vfx.update([0, 0, 0], 0);

  switch (shot.id) {
    case "SH01": {
      world.roomGroup.visible = true;
      world.updatePhoneScreens({
        senderSpinnerDeg: spinnerDeg,
        senderHasPhoto: true,
        receiverHasText: true,
        receiverHasPhoto: false,
      });

      const cutF = 45;
      if (f < cutF) {
        // Part 1 (0-44): Over-shoulder at Receiver's phone ("Nih fotonya!" landed, cat NOT yet visible)
        // Camera framed so Receiver's full head + beanie + hoodie + shoes + phone sit cleanly inside 1080x1920
        setCameraPose(world.ctx.camera, [1.68, 1.32, 2.32], [0.72, 1.0, 0.25], 46);
        world.receiver.applyPose({
          torsoPitch: 0.1,
          headPitch: 0.14,
          headYaw: -0.28,
          rightShoulderX: -0.75,
          rightElbowX: -0.8,
          expression: "curious",
          lookX: -0.3,
          lookY: -0.25,
        });
        world.sender.applyPose({ expression: "focused" });
      } else {
        // Part 2 (45-89): Cut to Sender tapping send on cat-in-yellow-box photo with spinning upload ring
        setCameraPose(world.ctx.camera, [-0.12, 1.28, 2.32], [-0.72, 1.0, 0.3], 46);
        world.sender.applyPose({
          torsoPitch: 0.08,
          headPitch: 0.12,
          headYaw: 0.28,
          rightShoulderX: -0.78,
          rightElbowX: -0.75,
          expression: "focused",
          lookX: 0.2,
          lookY: -0.25,
        });
      }
      break;
    }

    case "SH02": {
      world.roomGroup.visible = true;
      world.signalBarsGroup.visible = true;
      world.updatePhoneScreens({
        senderSpinnerDeg: spinnerDeg,
        senderHasPhoto: true,
        receiverHasText: true,
        receiverHasPhoto: false,
      });

      // Medium two-shot: Sender (left) holds phone up checking signal, Receiver (right) peeks waiting
      lerpCameraPose(
        world.ctx.camera,
        [0, 1.3, 5.4],
        [0, 1.25, 4.8],
        [0, 1.05, 0],
        [0, 1.05, 0],
        p,
        48,
        46
      );

      const shrug = Math.sin(p * Math.PI) * 0.14;
      world.sender.applyPose({
        headPitch: -0.1,
        headYaw: 0.15,
        leftShoulderZ: 0.35 + shrug,
        rightShoulderX: -0.85,
        rightElbowX: -0.6,
        expression: "curious",
        lookY: 0.25,
      });
      world.receiver.applyPose({
        torsoRoll: -0.08,
        headRoll: -0.1,
        headYaw: -0.3,
        rightShoulderX: -0.7,
        rightElbowX: -0.75,
        expression: "curious",
        lookX: -0.35,
      });
      break;
    }

    case "SH03": {
      world.roomGroup.visible = true;
      world.portalRing.visible = true;
      world.updatePhoneScreens({
        senderSpinnerDeg: spinnerDeg,
        senderHasPhoto: true,
        receiverHasText: true,
        receiverHasPhoto: false,
      });

      // Push-in into Sender's phone upload ring -> match-cut portal
      lerpCameraPose(
        world.ctx.camera,
        [-0.62, 1.12, 1.55],
        [-0.62, 1.02, 0.56],
        [-0.62, 1.02, 0.42],
        [-0.62, 1.02, 0.42],
        p,
        44,
        34
      );
      const ringScale = lerp(0.28, 2.4, p);
      world.portalRing.scale.setScalar(ringScale);
      world.portalRing.rotation.z = p * Math.PI * 2;

      world.sender.applyPose({
        headPitch: 0.1,
        expression: "focused",
      });
      break;
    }

    case "SH04": {
      // Wide 3/4 in Packet World: Sender (left), Storage (top center), Receiver (right), Text rail (bottom)
      world.packetGroup.visible = true;
      lerpCameraPose(
        world.ctx.camera,
        [0, 4.2, 11.4],
        [0.2, 3.8, 10.2],
        [0, 1.3, 0],
        [0, 1.3, 0],
        p,
        50,
        48
      );

      // Chat card glides cleanly from Sender (-2.2) to Receiver (+2.2) on lower text rail
      const chatX = lerp(-2.2, 2.2, p);
      world.chatCard.position.set(chatX, 0.62, 0.7);
      world.chatCard.visible = true;

      // Photo box waits at Sender side
      const [bx, by, bz] = uploadPos(0);
      world.photoBoxGroup.position.set(bx, by, bz);
      if (p > 0.85) {
        world.vfx.update([2.2, 0.62, 0.7], (p - 0.85) / 0.15, 0.5);
      }
      break;
    }

    case "SH05": {
      // Close-up on photo -> seals into dark-yellow box -> rises toward Storage (moving right)
      world.packetGroup.visible = true;
      const sealT = Math.min(1, p / 0.35);
      const moveT = Math.max(0, (p - 0.3) / 0.7) * 0.45;
      const [bx, by, bz] = uploadPos(moveT);
      world.photoBoxGroup.position.set(bx, by, bz);

      // Lids close from open (-1.1 rad) to sealed (0 rad)
      const openAngle = lerp(1.1, 0, sealT);
      world.photoBoxLidL.rotation.z = openAngle;
      world.photoBoxLidR.rotation.z = -openAngle;

      world.chatCard.visible = false;
      setCameraPose(
        world.ctx.camera,
        [bx - 0.8, by + 1.15, bz + 3.4],
        [bx + 0.3, by + 0.1, bz],
        42
      );
      if (sealT > 0.85 && sealT < 1) {
        world.vfx.update([bx, by + 0.4, bz], (sealT - 0.85) / 0.15, 0.45);
      }
      break;
    }

    case "SH06": {
      // Medium at end of upload ramp: box STOPS at 0.72 before Storage, single stall ring pulses, chat card passes below
      world.packetGroup.visible = true;
      const [bx, by, bz] = uploadPos(0.72);
      world.photoBoxGroup.position.set(bx, by, bz);

      world.stallRing.visible = true;
      world.stallRing.position.set(bx, by + 0.1, bz + 0.52);
      world.stallRing.scale.setScalar(1 + Math.sin(f * 0.25) * 0.08);

      // Another chat card zips past below on lower text rail
      world.chatCard.visible = false;
      world.extraChatCard.visible = true;
      world.extraChatCard.position.set(lerp(-2.2, 2.2, p), 0.62, 0.7);

      setCameraPose(world.ctx.camera, [-0.4, 3.0, 5.8], [-0.4, 1.65, -0.3], 45);
      break;
    }

    case "SH07": {
      // Same camera angle: box resumes & enters Storage (0.72 -> 1.0), then Blue Pointer Card exits Sender along text rail
      world.packetGroup.visible = true;
      const enterT = Math.min(1, p / 0.45);
      const boxProgress = lerp(0.72, 1.0, enterT);
      const [bx, by, bz] = uploadPos(boxProgress);
      world.photoBoxGroup.position.set(bx, by, bz);
      world.photoBoxGroup.visible = enterT < 0.98;

      if (enterT > 0.85 && enterT < 1) {
        world.vfx.update([0, 2.65, -1.0], (enterT - 0.85) / 0.15, 0.7);
      }

      if (p > 0.42) {
        const ptrT = (p - 0.42) / 0.58;
        world.pointerCard.visible = true;
        world.pointerCard.position.set(lerp(-2.2, 1.2, ptrT), 0.62, 0.7);
      }

      setCameraPose(world.ctx.camera, [-0.4, 3.0, 5.8], [-0.2, 1.6, -0.2], 45);
      break;
    }

    case "SH08": {
      // Track Pointer Card arriving at Receiver -> fetch sealed box from Storage -> box opens ONLY at Receiver
      world.packetGroup.visible = true;
      const ptrArrivedT = Math.min(1, p / 0.25);
      if (ptrArrivedT < 1) {
        world.pointerCard.visible = true;
        world.pointerCard.position.set(lerp(1.2, 2.2, ptrArrivedT), 0.62, 0.7);
      }

      const fetchT = Math.max(0, Math.min(1, (p - 0.22) / 0.52));
      const [bx, by, bz] = downloadPos(fetchT);
      world.photoBoxGroup.position.set(bx, by, bz);
      world.photoBoxGroup.visible = true;

      if (p > 0.74) {
        const openT = Math.min(1, (p - 0.74) / 0.22);
        const openAng = lerp(0, 1.15, openT);
        world.photoBoxLidL.rotation.z = openAng;
        world.photoBoxLidR.rotation.z = -openAng;
        world.catRevealPlane.visible = true;
        world.catRevealPlane.position.y = lerp(0.35, 0.72, openT);
        if (openT > 0.1 && openT < 0.4) {
          world.vfx.update([bx, by + 0.6, bz], (openT - 0.1) / 0.3, 0.65);
        }
      }

      // Camera tracks smoothly toward Receiver side
      lerpCameraPose(
        world.ctx.camera,
        [0.8, 3.0, 6.0],
        [2.2, 1.9, 3.8],
        [0.9, 1.6, -0.3],
        [2.2, 0.95, 0],
        p,
        45,
        42
      );
      break;
    }

    case "SH09": {
      // Same over-shoulder angle at Receiver's phone as SH01! Cat photo appears below "Nih fotonya!"
      world.roomGroup.visible = true;
      const arrived = p > 0.22;
      world.updatePhoneScreens({
        senderSpinnerDeg: 0,
        senderHasPhoto: true,
        receiverHasText: true,
        receiverHasPhoto: arrived,
      });

      setCameraPose(world.ctx.camera, [1.45, 1.38, 1.35], [0.62, 1.05, 0.3], 44);
      world.receiver.applyPose({
        torsoPitch: 0.1,
        headPitch: arrived ? 0.06 : 0.18,
        headYaw: -0.25,
        rightShoulderX: -0.75,
        rightElbowX: -0.8,
        expression: arrived ? "relieved" : "curious",
        lookX: -0.25,
        lookY: arrived ? -0.15 : -0.3,
      });
      if (arrived && p < 0.42) {
        world.vfx.update([0.62, 1.12, 0.45], (p - 0.22) / 0.2, 0.4);
      }
      break;
    }
  }
}

export const S06E02WhatsApp: React.FC<S06E02WhatsAppProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<S06E02World | null>(null);

  const activeShot = useMemo(() => {
    return (
      episode.shots.find((s) => frame >= s.startFrame && frame < s.endFrameExclusive) ??
      episode.shots[episode.shots.length - 1]
    );
  }, [episode.shots, frame]);

  const localFrame = Math.max(0, frame - activeShot.startFrame);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const world = createS06E02World(1080, 1920);
    worldRef.current = world;
    world.ctx.renderer.domElement.style.width = "100%";
    world.ctx.renderer.domElement.style.height = "100%";
    world.ctx.renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(world.ctx.renderer.domElement);
    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    const world = worldRef.current;
    if (!world || !activeShot || activeShot.id === "SH01") return;
    renderS06E02Shot(world, activeShot, localFrame);
    world.ctx.render();
  }, [activeShot, localFrame]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A" }}>
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          inset: 0,
          display: activeShot.id === "SH01" ? "none" : "block",
        }}
      />
      {activeShot.id === "SH01" && <S06E02SH01 localFrame={localFrame} />}
      <Audio src={staticFile("assets/audio/s06e02_master.wav")} volume={1} />
      <SnappyCaptions captions={episode.captions} bottom={260} />
    </AbsoluteFill>
  );
};
