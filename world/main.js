// ── TSD Overworld ───────────────────────────────────────────────────
// Minecraft-physics, Terraria-textured 3D catalogue. Overhauled render:
// ACES tone mapping, player-following sun shadows, bloom, animated water
// + swim physics, biomes, vegetation and an underwater view.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buildAtlas } from "./src/textures.js";
import { World } from "./src/world.js";
import { Player } from "./src/player.js";
import { Input } from "./src/input.js";
import { Hud } from "./src/hud.js";
import { placeMonuments } from "./src/statues.js";
import { Collectibles } from "./src/collectibles.js";
import { repoUrl } from "./src/catalogue.js";
import { createSky } from "./src/sky.js";
import { createWaterMaterial } from "./src/water.js";
import { createVegetation } from "./src/vegetation.js";

const canvas = document.getElementById("game");
const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const hud = new Hud(isTouch);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xcfe9f7);
const FOG = { color: HORIZON.getHex(), near: 56, far: 230 };
const UNDERFOG = { color: 0x1d5b86, near: 0.5, far: 24 };
scene.fog = new THREE.Fog(FOG.color, FOG.near, FOG.far);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 1200);
const sunDir = new THREE.Vector3(0.55, 0.78, 0.32).normalize();

const sky = createSky(scene, sunDir);

// ── lights ──
scene.add(new THREE.HemisphereLight(0xbfe3fb, 0x4d6b42, 0.8));
scene.add(new THREE.AmbientLight(0x33425a, 0.32));
const sun = new THREE.DirectionalLight(0xfff2d6, 2.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 160;
sun.shadow.camera.left = -44; sun.shadow.camera.right = 44;
sun.shadow.camera.top = 44; sun.shadow.camera.bottom = -44;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.5;
const sunTarget = new THREE.Object3D();
scene.add(sun, sunTarget);
sun.target = sunTarget;

// ── post-processing (bloom) ──
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.5, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

let player, input, collectibles, vegetation, monuments = [], beacon, waterMat, splash;
let activeMonument = null, underwater = false;
const clock = new THREE.Clock();

const underwaterEl = document.getElementById("underwater");

boot();

async function boot() {
  await frame();
  hud.setProgress(0.08, "Carving the island…");
  const world = new World({ size: 160, seed: 41071 });
  globalThis.__world = world;
  world.generate();
  hud.setProgress(0.3, "Raising the monuments…");
  await frame();

  const placed = await placeMonuments(world, scene);
  monuments = placed.monuments; beacon = placed.beacon;
  hud.setProgress(0.5, "Painting Terraria textures…");
  await frame();

  const atlas = buildAtlas();
  const { opaqueMesh, waterMesh } = world.build(atlas);
  scene.add(opaqueMesh, waterMesh);
  waterMesh.material.dispose();
  waterMat = createWaterMaterial({ sunDir, fogColor: FOG.color, fogNear: FOG.near, fogFar: FOG.far });
  waterMesh.material = waterMat;
  waterMesh.renderOrder = 1;
  this_world = world;
  hud.setProgress(0.68, "Planting the wilderness…");
  await frame();

  vegetation = createVegetation(world, scene);
  hud.setProgress(0.84, "Scattering hidden gems…");
  await frame();

  collectibles = new Collectibles(world, scene);
  hud.setGemTotal(collectibles.total);
  collectibles.onCollect = (n) => { hud.setGems(n); hud.toast(`<b>&#9670; Gem ${n}/${collectibles.total}</b> &middot; found`, 1600); };
  collectibles.onComplete = () => { hud.toast(`<b>&#9670; All ${collectibles.total} TSD gems found!</b><br>You know this island better than anyone.`, 5000); beacon.glow.material.opacity = 1; beacon.glow.scale.set(7, 7, 1); };

  player = new Player(world);
  const spawnY = world.columnTopY(world.cx, world.cz + 6);
  player.spawn(world.cx + 0.5, spawnY, world.cz + 6.5);
  player.camYaw = 0; player.camPitch = 0.3;
  scene.add(player.object);

  splash = makeSplash();
  scene.add(splash.points);

  input = new Input(canvas);
  hud.onPlay(() => canvas.requestPointerLock?.());
  hud.onVisit(() => input.triggerInteract());
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === canvas) hud.hideLock(); else hud.showLock();
  });

  window.OVERWORLD = { player, world, input, camera, scene, monuments, collectibles, get active() { return activeMonument; } };
  hud.setProgress(1, "Ready");
  hud.finishLoading();
  if (isTouch) hud.toast("Drag to look &middot; left stick to move &middot; hold <b>JUMP</b> to swim up", 4600);
  else hud.showLock();
  hud.fadeControlsAfter(15000);

  renderer.setAnimationLoop(tick);
}

let this_world = null;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  const world = this_world;

  input?.update();
  const paused = !isTouch && !input.locked;
  if (paused) { input.move.x = 0; input.move.z = 0; input.consumeLook(); }

  if (player) {
    player.update(dt, input, camera);
    if (!paused) handleInteraction();

    // splash on water entry
    if (player.enteredWater) { player.enteredWater = false; triggerSplash(player.position.x, world.waterY, player.position.z); }

    // sun shadow follows the player
    sunTarget.position.copy(player.position);
    sun.position.copy(player.position).addScaledVector(sunDir, 70);

    // underwater state (camera submerged)
    const cu = world.isWater(Math.floor(camera.position.x), Math.floor(camera.position.y), Math.floor(camera.position.z));
    if (cu !== underwater) setUnderwater(cu);
  }

  // animate monuments
  for (const m of monuments) {
    const isActive = m === activeMonument;
    m.emblem.position.y = m.emblemBaseY + Math.sin(t * 1.6 + m.center.x) * 0.16;
    m.glow.position.y = m.emblem.position.y;
    m.glow.material.opacity = isActive ? 0.95 : 0.55;
    const s = isActive ? 1.95 + Math.sin(t * 6) * 0.08 : 1.7;
    m.emblem.scale.set(s, s, 1);
    m.ring.material.opacity = isActive ? 0.35 + Math.sin(t * 5) * 0.18 : 0;
  }
  if (beacon) { beacon.prism.position.y = this_world.plazaY + 5.2 + Math.sin(t * 1.2) * 0.2; beacon.glow.position.y = beacon.prism.position.y; }

  collectibles?.update(dt, t, player.position);
  vegetation?.update(t);
  if (waterMat) waterMat.uniforms.u_time.value = t;
  sky.update(dt, camera.position);
  updateSplash(dt);

  composer.render();
}

function handleInteraction() {
  let best = null, bestD = Infinity;
  const px = player.position.x, pz = player.position.z;
  for (const m of monuments) {
    const d = Math.hypot(px - m.center.x, pz - m.center.z);
    if (d < m.radius && d < bestD) { bestD = d; best = m; }
  }
  if (best !== activeMonument) { activeMonument = best; best ? hud.showPrompt(best.project) : hud.hidePrompt(); }
  if (input.consumeInteract() && activeMonument) window.open(activeMonument.project.url, "_blank", "noopener");
  if (input.consumeRepo() && activeMonument?.project.repo) window.open(repoUrl(activeMonument.project.repo), "_blank", "noopener");
}

function setUnderwater(on) {
  underwater = on;
  const f = on ? UNDERFOG : FOG;
  scene.fog.color.setHex(f.color);
  scene.fog.near = f.near; scene.fog.far = f.far;
  if (waterMat) {
    waterMat.uniforms.fogColor.value.setHex(f.color);
    waterMat.uniforms.fogNear.value = f.near;
    waterMat.uniforms.fogFar.value = f.far;
  }
  if (underwaterEl) underwaterEl.classList.toggle("on", on);
}

// ── splash particles ──
function makeSplash() {
  const N = 28;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d").createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(220,240,255,0.95)"); g.addColorStop(1, "rgba(180,220,250,0)");
  const ctx = c.getContext("2d"); ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.PointsMaterial({ map: tex, size: 0.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); pts.visible = false; pts.frustumCulled = false;
  return { points: pts, geo, mat, N, vel: new Float32Array(N * 3), life: 0 };
}
function triggerSplash(x, y, z) {
  const s = splash; s.life = 1; s.points.visible = true;
  const pos = s.geo.attributes.position.array;
  for (let i = 0; i < s.N; i++) {
    pos[i * 3] = x; pos[i * 3 + 1] = y + 0.1; pos[i * 3 + 2] = z;
    const a = (i / s.N) * Math.PI * 2, sp = 1.5 + (i % 4);
    s.vel[i * 3] = Math.cos(a) * sp * 0.4;
    s.vel[i * 3 + 1] = 3 + (i % 5);
    s.vel[i * 3 + 2] = Math.sin(a) * sp * 0.4;
  }
  s.geo.attributes.position.needsUpdate = true;
}
function updateSplash(dt) {
  const s = splash; if (!s || s.life <= 0) return;
  s.life -= dt * 1.6;
  const pos = s.geo.attributes.position.array;
  for (let i = 0; i < s.N; i++) {
    s.vel[i * 3 + 1] -= 14 * dt;
    pos[i * 3] += s.vel[i * 3] * dt;
    pos[i * 3 + 1] += s.vel[i * 3 + 1] * dt;
    pos[i * 3 + 2] += s.vel[i * 3 + 2] * dt;
  }
  s.geo.attributes.position.needsUpdate = true;
  s.mat.opacity = Math.max(0, s.life);
  if (s.life <= 0) s.points.visible = false;
}

function frame() { return new Promise((r) => setTimeout(r, 0)); }

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});
