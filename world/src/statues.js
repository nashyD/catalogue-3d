// ── Monuments ───────────────────────────────────────────────────────
// One monument per catalogue project, arranged as a spawn-hub ring
// grouped by section. Pedestals are stamped into the voxel grid (so they
// collide + carry Terraria textures); the floating emblem, glow, sign
// and highlight ring are separate 3D objects. Walk up + click / press E
// to open the project; right-click / R opens its repo.
import * as THREE from "three";
import { SECTIONS, PALETTE, ICON_MARKS, repoUrl } from "./catalogue.js";
import { BLOCK } from "./world.js";
import { svgToTexture, textTexture } from "./textures.js";

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

// Soft radial glow sprite (re-used, tinted per section).
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.35, "rgba(168,209,237,0.55)");
  g.addColorStop(1, "rgba(123,184,224,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const SECTION_ACCENT = {
  TSD:      { block: BLOCK.CAROLINA_BRICK, glow: 0x7BB8E0, ring: 0x4B9CD3 },
  Personal: { block: BLOCK.NAVY,           glow: 0xa8d1ed, ring: 0x7BB8E0 },
  School:   { block: BLOCK.GOLD,           glow: 0xf1e4a6, ring: 0xc9b896 },
};

export async function placeMonuments(world, scene) {
  const group = new THREE.Group();
  scene.add(group);
  const monuments = [];
  const cx = world.cx, cz = world.cz;
  const baseY = world.plazaY + 1;          // walkable plaza surface
  const GLOW = glowTexture();

  // Build the ordered ring: a banner before each section, then its projects.
  const ring = [];
  for (const s of SECTIONS) {
    ring.push({ banner: s.title });
    for (const p of s.projects) ring.push({ project: p, section: s.title });
  }
  const R = 19.5;
  const step = (Math.PI * 2) / ring.length;

  // pre-rasterise every emblem (+ the central TSD prism)
  const emblemTex = {};
  await Promise.all(
    Object.entries(ICON_MARKS).map(async ([name, svg]) => { emblemTex[name] = await svgToTexture(svg, 256); })
  );

  ring.forEach((slot, i) => {
    const theta = i * step;
    const px = Math.round(cx + R * Math.sin(theta));
    const pz = Math.round(cz + R * Math.cos(theta));
    const yawToCenter = Math.atan2(cx - px, cz - pz);

    // pave a spoke from the plaza centre out to this slot
    paveSpoke(world, cx, cz, px, pz);

    if (slot.banner) { buildBanner(world, group, px, pz, baseY, yawToCenter, slot.banner); return; }

    const accent = SECTION_ACCENT[slot.section];
    const m = buildMonument(world, group, px, pz, baseY, yawToCenter, slot.project, accent, emblemTex[slot.project.name], GLOW);
    monuments.push(m);
  });

  // central TSD beacon (landmark, not clickable)
  const beacon = buildBeacon(world, group, cx, cz, baseY, emblemTex["TSD Ventures"], GLOW);

  return { group, monuments, beacon };
}

function paveSpoke(world, cx, cz, px, pz) {
  const steps = Math.ceil(Math.hypot(px - cx, pz - cz));
  for (let s = 2; s <= steps; s++) {
    const t = s / steps;
    const x = Math.round(cx + (px - cx) * t);
    const z = Math.round(cz + (pz - cz) * t);
    if (world.get(x, world.plazaY, z) === BLOCK.MARBLE) world.set(x, world.plazaY, z, BLOCK.PATH);
  }
}

function buildMonument(world, group, px, pz, baseY, yaw, project, accent, emblem, glowTex) {
  // ── stamp pedestal blocks (collide + texture via world mesh) ──
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) world.set(px + dx, baseY, pz + dz, BLOCK.STONE_BRICK);
  world.set(px, baseY + 1, pz, accent.block);
  world.set(px, baseY + 2, pz, accent.block);
  world.set(px, baseY + 3, pz, BLOCK.NAVY);
  // flanking lanterns on the front edge
  const fx = Math.sign(Math.round(Math.sin(yaw))) || 0;
  const fz = Math.sign(Math.round(Math.cos(yaw))) || 0;
  world.set(px + 1, baseY + 1, pz, BLOCK.LANTERN);
  world.set(px - 1, baseY + 1, pz, BLOCK.LANTERN);

  const center = new THREE.Vector3(px + 0.5, baseY, pz + 0.5);
  const capTop = baseY + 4;

  // ── emblem + glow (sprites auto-billboard) ──
  const emblemSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: emblem, transparent: true, depthWrite: false }));
  emblemSprite.scale.set(1.7, 1.7, 1);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: accent.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  glow.scale.set(3.4, 3.4, 1);
  const emblemY = capTop + 1.25;
  emblemSprite.position.set(center.x, emblemY, center.z);
  glow.position.copy(emblemSprite.position);
  group.add(glow, emblemSprite);

  // ── nameplate sign, in front of the pedestal facing centre ──
  const sign = buildSign(world, group, center, baseY, yaw, project.name, host(project.url));

  // ── highlight ring on the ground (shown when active) ──
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.0, 2.45, 40),
    new THREE.MeshBasicMaterial({ color: accent.ring, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(center.x, baseY + 0.04, center.z);
  group.add(ring);

  return {
    project, center, radius: 3.4,
    emblem: emblemSprite, glow, ring, sign,
    emblemBaseY: emblemY,
  };
}

function buildSign(world, group, center, baseY, yaw, name, sub) {
  const sign = new THREE.Group();
  const dirX = Math.sin(yaw), dirZ = Math.cos(yaw);   // toward centre
  const sx = center.x + dirX * 2.1, sz = center.z + dirZ * 2.1;
  const panelY = baseY + 1.5;

  const plank = new THREE.MeshLambertMaterial({ color: 0x8a5d34 });
  const postGeo = new THREE.BoxGeometry(0.1, panelY - baseY, 0.1);
  for (const ox of [-0.85, 0.85]) {
    const post = new THREE.Mesh(postGeo, plank);
    post.position.set(sx + Math.cos(yaw) * ox, baseY + (panelY - baseY) / 2, sz - Math.sin(yaw) * ox);
    sign.add(post);
  }
  const tex = textTexture(name, { sub, width: 512, height: 128 });
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.52),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  panel.position.set(sx, panelY, sz);
  panel.rotation.y = yaw;
  // thin plank frame behind the panel
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.66, 0.06), plank);
  frame.position.set(sx, panelY, sz);
  frame.rotation.y = yaw;
  frame.position.x -= dirX * 0.04; frame.position.z -= dirZ * 0.04;
  sign.add(frame, panel);
  group.add(sign);
  return sign;
}

function buildBanner(world, group, px, pz, baseY, yaw, title) {
  // a tall carolina pillar topped with a hanging section banner
  for (let y = 0; y < 4; y++) world.set(px, baseY + y, pz, y === 3 ? BLOCK.NAVY : BLOCK.CAROLINA_BRICK);
  world.set(px, baseY, pz - 0 + 0, BLOCK.STONE_BRICK);

  const tex = textTexture(title.toUpperCase(), {
    width: 256, height: 320, bg: "rgba(19,41,75,0.95)", accent: "#7BB8E0",
    font: "700 40px Inter, system-ui, sans-serif",
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.9),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  banner.position.set(px + 0.5, baseY + 2.4, pz + 0.5);
  banner.rotation.y = yaw;
  group.add(banner);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTextureShared(), color: 0x7BB8E0, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(3, 4, 1);
  glow.position.set(px + 0.5, baseY + 2.4, pz + 0.5);
  group.add(glow);
}

let _sharedGlow = null;
function glowTextureShared() { if (!_sharedGlow) _sharedGlow = glowTexture(); return _sharedGlow; }

function buildBeacon(world, group, cx, cz, baseY, emblem, glowTex) {
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) world.set(cx + dx, baseY, cz + dz, BLOCK.NAVY);
  world.set(cx, baseY + 1, cz, BLOCK.CAROLINA_BRICK);
  world.set(cx, baseY + 2, cz, BLOCK.GOLD);

  const center = new THREE.Vector3(cx + 0.5, baseY, cz + 0.5);
  const prism = new THREE.Sprite(new THREE.SpriteMaterial({ map: emblem, transparent: true, depthWrite: false }));
  prism.scale.set(2.2, 2.2, 1);
  prism.position.set(center.x, baseY + 4.2, center.z);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xa8d1ed, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(5, 5, 1);
  glow.position.copy(prism.position);

  // translucent light beam
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.55, 16, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x7BB8E0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  beam.position.set(center.x, baseY + 9, center.z);

  const light = new THREE.PointLight(0xbfe0ff, 0.8, 30, 2);
  light.position.set(center.x, baseY + 5, center.z);

  // floating in-world title
  const titleTex = textTexture("THE  CATALOGUE", { width: 640, height: 140, bg: "rgba(12,21,36,0.0)", accent: "#7BB8E0", font: "600 64px 'Playfair Display', Georgia, serif", fg: "#eaf2fb" });
  const title = new THREE.Sprite(new THREE.SpriteMaterial({ map: titleTex, transparent: true, depthWrite: false }));
  title.scale.set(6, 1.3, 1);
  title.position.set(center.x, baseY + 6.9, center.z);

  group.add(prism, glow, beam, light, title);
  return { prism, glow, center, beam, title };
}
