import * as THREE from "three";

export class BurstVfx {
  public readonly group: THREE.Group;
  private readonly particles: THREE.Mesh[];

  constructor(color = "#FACC15", count = 10, radius = 0.05) {
    this.group = new THREE.Group();
    this.particles = [];
    const geo = new THREE.SphereGeometry(radius, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      this.group.add(m);
      this.particles.push(m);
    }
    this.group.visible = false;
  }

  /**
   * Deterministic burst animation from progress 0..1.
   */
  public update(origin: [number, number, number], progress: number, spread = 0.65) {
    if (progress <= 0 || progress >= 1) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;
    this.group.position.set(origin[0], origin[1], origin[2]);

    const ease = 1 - Math.pow(1 - progress, 2);
    const scale = Math.max(0.05, 1 - progress);

    for (let i = 0; i < this.particles.length; i++) {
      const a = (i / this.particles.length) * Math.PI * 2;
      const elev = ((i % 3) - 1) * 0.35;
      const r = ease * spread;
      const p = this.particles[i];
      p.position.set(Math.cos(a) * r, Math.abs(Math.sin(a * 0.5)) * r * 0.6 + elev * r, Math.sin(a) * r);
      p.scale.setScalar(scale);
    }
  }
}
