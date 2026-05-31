// ── Collectibles ────────────────────────────────────────────────────
// Hidden TSD gems scattered through the wilderness (peak, forest, far
// shores). Spin + bob, glow so they're findable but tucked away, and
// tally on the HUD. Finding them all fires a reward callback.
import * as THREE from "three";
import { BLOCK } from "./world.js";

function gemGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(200,230,255,0.95)");
  g.addColorStop(0.4, "rgba(123,184,224,0.5)");
  g.addColorStop(1, "rgba(123,184,224,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Collectibles {
  constructor(world, scene) {
    this.world = world;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.gems = [];
    this.count = 0;
    this.onCollect = null;
    this.onComplete = null;

    const glowTex = gemGlowTexture();
    const gemGeo = new THREE.OctahedronGeometry(0.34, 0);
    const gemMat = new THREE.MeshLambertMaterial({ color: 0x7BB8E0, emissive: 0x2c5f8a, emissiveIntensity: 0.7 });

    for (const [x, z] of this._spots()) {
      const y = world.columnTopY(x, z);
      if (y <= 1) continue;
      const g = new THREE.Group();
      g.position.set(x + 0.5, y + 0.6, z + 0.5);
      const gem = new THREE.Mesh(gemGeo, gemMat);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.scale.set(1.6, 1.6, 1);
      g.add(gem, glow);
      this.group.add(g);
      this.gems.push({ node: g, gem, glow, collected: false, baseY: y + 0.6, seed: this.gems.length });
    }
    this.total = this.gems.length;
  }

  // deterministic scenic spots out in the wilderness
  _spots() {
    const w = this.world, out = [];
    const push = (x, z) => {
      x = Math.max(3, Math.min(w.SIZE - 3, Math.round(x)));
      z = Math.max(3, Math.min(w.SIZE - 3, Math.round(z)));
      out.push([x, z]);
    };
    for (const pk of (w.peaks || [])) push(pk.x, pk.z);   // snowy peaks
    const ring = w.plazaOuter + 6;
    const golden = 2.39996;
    for (let k = 0; k < 22; k++) {
      const r = ring + (k % 6) * 6;
      const a = k * golden;
      push(w.cx + Math.cos(a) * r, w.cz + Math.sin(a) * r);
    }
    // tuck a few near trees / lake shores
    for (let i = 0; i < Math.min(4, w.treePositions.length); i++) {
      const t = w.treePositions[(i * 137 + 5) % w.treePositions.length];
      push(t[0] + 2, t[2] + 1);
    }
    for (const lk of (w.lakes || [])) push(lk.x + lk.r + 2, lk.z);
    // keep only land spots above the waterline, de-duplicated
    const seen = new Set();
    return out.filter(([x, z]) => {
      const key = x + ":" + z;
      if (seen.has(key)) return false; seen.add(key);
      const y = w.columnTopY(x, z);
      const top = w.get(x, y - 1, z);
      return y > w.SEA + 1 && top !== BLOCK.WATER && Math.hypot(x - w.cx, z - w.cz) > w.plazaOuter;
    }).slice(0, 16);
  }

  update(dt, t, playerPos) {
    for (const g of this.gems) {
      if (g.collected) continue;
      g.gem.rotation.y += dt * 1.8;
      g.gem.rotation.x = Math.sin(t * 1.5 + g.seed) * 0.25;
      g.node.position.y = g.baseY + Math.sin(t * 2 + g.seed) * 0.18;
      const d = Math.hypot(playerPos.x - g.node.position.x, (playerPos.y + 0.9) - g.node.position.y, playerPos.z - g.node.position.z);
      if (d < 1.7) this._collect(g);
    }
  }

  _collect(g) {
    g.collected = true;
    g.node.visible = false;
    this.count++;
    this.onCollect?.(this.count, this.total);
    if (this.count === this.total) this.onComplete?.();
  }
}
