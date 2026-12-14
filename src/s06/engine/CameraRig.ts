import * as THREE from "three";

export function setCameraPose(
  camera: THREE.PerspectiveCamera,
  pos: [number, number, number],
  target: [number, number, number],
  fov = 46
) {
  camera.fov = fov;
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateProjectionMatrix();
}

export function lerpCameraPose(
  camera: THREE.PerspectiveCamera,
  fromPos: [number, number, number],
  toPos: [number, number, number],
  fromTarget: [number, number, number],
  toTarget: [number, number, number],
  t: number,
  fromFov = 46,
  toFov = 46
) {
  const k = Math.max(0, Math.min(1, t));
  const ease = k * k * (3 - 2 * k); // smoothstep
  const px = fromPos[0] + (toPos[0] - fromPos[0]) * ease;
  const py = fromPos[1] + (toPos[1] - fromPos[1]) * ease;
  const pz = fromPos[2] + (toPos[2] - fromPos[2]) * ease;

  const tx = fromTarget[0] + (toTarget[0] - fromTarget[0]) * ease;
  const ty = fromTarget[1] + (toTarget[1] - fromTarget[1]) * ease;
  const tz = fromTarget[2] + (toTarget[2] - fromTarget[2]) * ease;

  const fov = fromFov + (toFov - fromFov) * ease;
  setCameraPose(camera, [px, py, pz], [tx, ty, tz], fov);
}

export function applyCameraShake(
  camera: THREE.PerspectiveCamera,
  frame: number,
  intensity = 0.04
) {
  if (intensity <= 0) return;
  camera.position.x += Math.sin(frame * 2.7) * intensity;
  camera.position.y += Math.cos(frame * 3.4) * intensity * 0.75;
}
