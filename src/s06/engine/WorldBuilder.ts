import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

export interface WorldTheme {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  skyGround: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  bloomStrength?: number;
}

export const GOLDEN_HOUR_THEME: WorldTheme = {
  skyTop: "#1E293B",
  skyMid: "#9A3412",
  skyHorizon: "#F97316",
  skyGround: "#14532D",
  fogColor: "#FB923C",
  fogNear: 22,
  fogFar: 68,
  sunColor: "#FFF7ED",
  sunIntensity: 2.4,
  hemiSky: "#FDE68A",
  hemiGround: "#14532D",
  bloomStrength: 0.18,
};

export const PACKET_WORLD_THEME: WorldTheme = {
  skyTop: "#0F172A",
  skyMid: "#1E3A8A",
  skyHorizon: "#38BDF8",
  skyGround: "#0F172A",
  fogColor: "#1E293B",
  fogNear: 20,
  fogFar: 62,
  sunColor: "#FFFBEB",
  sunIntensity: 2.2,
  hemiSky: "#7DD3FC",
  hemiGround: "#1E293B",
  bloomStrength: 0.24,
};

export interface S06WorldContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  sun: THREE.DirectionalLight;
  render: () => void;
  dispose: () => void;
}

function createGradientEquirectTexture(theme: WorldTheme): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, theme.skyTop);
  grad.addColorStop(0.32, theme.skyMid);
  grad.addColorStop(0.52, theme.skyHorizon);
  grad.addColorStop(1.0, theme.skyGround);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Warm sun disc for IBL highlights
  const sunGrad = ctx.createRadialGradient(720, 220, 10, 720, 220, 120);
  sunGrad.addColorStop(0, "rgba(255, 251, 235, 0.95)");
  sunGrad.addColorStop(0.3, "rgba(253, 224, 71, 0.5)");
  sunGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(580, 80, 280, 280);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createS06World(
  theme: WorldTheme = GOLDEN_HOUR_THEME,
  width = 1080,
  height = 1920
): S06WorldContext {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const envTex = createGradientEquirectTexture(theme);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envTex);
  scene.background = envTex;
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.08, 160);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(
    new UnrealBloomPass(
      new THREE.Vector2(width, height),
      theme.bloomStrength ?? 0.2,
      0.45,
      1.12
    )
  );
  composer.addPass(new OutputPass());

  const hemi = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, 0.8);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
  sun.position.set(10, 16, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Subtle cool rim light for crisp 3D silhouette separation
  const rim = new THREE.DirectionalLight("#BAE6FD", 0.55);
  rim.position.set(-10, 8, -12);
  scene.add(rim);

  return {
    scene,
    camera,
    renderer,
    composer,
    sun,
    render: () => composer.render(),
    dispose: () => {
      composer.dispose();
      envRT.dispose();
      envTex.dispose();
      renderer.dispose();
    },
  };
}

export function addOutlinedBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: string | number,
  outlineScale = 1.04
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const outline = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.BackSide })
  );
  outline.scale.set(
    1 + (outlineScale - 1) * (Math.max(w, h, d) / Math.max(0.05, w)),
    1 + (outlineScale - 1) * (Math.max(w, h, d) / Math.max(0.05, h)),
    1 + (outlineScale - 1) * (Math.max(w, h, d) / Math.max(0.05, d))
  );
  mesh.add(outline);
  parent.add(mesh);
  return mesh;
}
