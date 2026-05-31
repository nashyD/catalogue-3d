// ── TSD Overworld ───────────────────────────────────────────────────
// Minecraft-physics, Terraria-textured 3D version of the TSD catalogue.
// Walk a third-person avatar around a voxel island hub; each project is
// a monument you walk up to and click / press E to open.
import * as THREE from "three";
import { buildAtlas } from "./src/textures.js";
import { World } from "./src/world.js";
import { Player } from "./src/player.js";
import { Input } from "./src/input.js";
import { Hud } from "./src/hud.js";
import { placeMonuments } from "./src/statues.js";
import { Collectibles } from "./src/collectibles.js";
import { repoUrl } from "./src/catalogue.js";

const canvas = document.getElementById("game");
const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const hud = new Hud(isTouch);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xcfe9f7);
scene.fog = new THREE.Fog(HORIZON, 48, 125);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 600);

// ── sky dome (Terraria daytime gradient) ──
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(400, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x4f9fd6) }, bot: { value: new THREE.Color(0xdff1fb) } },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 bot;
      void main(){ float h = clamp(normalize(vP).y, 0.0, 1.0); gl_FragColor = vec4(mix(bot, top, pow(h, 0.62)), 1.0); }`,
  })
);
scene.add(sky);

// ── sun + clouds ──
const sunDir = new THREE.Vector3(0.5, 0.82, 0.28).normalize();
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture("#fff8e0", "#ffd97a"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
sunSprite.scale.set(46, 46, 1);
sunSprite.position.copy(sunDir).multiplyScalar(330);
scene.add(sunSprite);

const cloudTex = cloudTexture();
const clouds = new THREE.Group();
for (let i = 0; i < 16; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  const sc = 22 + (i * 53 % 30);
  s.scale.set(sc, sc * 0.5, 1);
  s.position.set((i * 67 % 240) - 120, 58 + (i * 31 % 26), (i * 113 % 240) - 120 + 55);
  s.userData.speed = 0.6 + (i % 5) * 0.22;
  clouds.add(s);
}
scene.add(clouds);

// ── lights ──
scene.add(new THREE.HemisphereLight(0xdff1fb, 0x4a6647, 0.95));
const sun = new THREE.DirectionalLight(0xfff3da, 1.35);
sun.position.copy(sunDir).multiplyScalar(60);
scene.add(sun);
scene.add(new THREE.AmbientLight(0x3b4a63, 0.35));

// ── build the world ──
hud.setProgress(0.08, "Carving the island…");
const world = new World({ size: 110, seed: 41071 });

let player, input, collectibles, monuments = [], beacon;
let activeMonument = null;
const clock = new THREE.Clock();

boot();

async function boot() {
  await frame();
  world.generate();
  hud.setProgress(0.32, "Raising the monuments…");
  await frame();

  const placed = await placeMonuments(world, scene);
  monuments = placed.monuments;
  beacon = placed.beacon;
  hud.setProgress(0.55, "Painting Terraria textures…");
  await frame();

  const atlas = buildAtlas();
  const { opaqueMesh, waterMesh } = world.build(atlas);
  scene.add(opaqueMesh, waterMesh);
  waterRef = waterMesh;
  hud.setProgress(0.82, "Scattering hidden gems…");
  await frame();

  collectibles = new Collectibles(world, scene);
  hud.setGemTotal(collectibles.total);
  collectibles.onCollect = (n) => { hud.setGems(n); hud.toast(`<b>&#9670; Gem ${n}/${collectibles.total}</b> &middot; found`, 1600); };
  collectibles.onComplete = () => {
    hud.toast(`<b>&#9670; All ${collectibles.total} TSD gems found!</b><br>You know this island better than anyone.`, 5000);
    beacon.glow.material.opacity = 1; beacon.glow.scale.set(7, 7, 1);
  };

  // player + contact shadow
  player = new Player(world);
  const spawnY = world.columnTopY(world.cx, world.cz + 6);
  player.spawn(world.cx + 0.5, spawnY, world.cz + 6.5);
  player.camYaw = 0; player.camPitch = 0.3;          // face the beacon
  scene.add(player.object);

  blobShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: radialTexture("rgba(0,0,0,0.55)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false })
  );
  blobShadow.rotation.x = -Math.PI / 2;
  scene.add(blobShadow);

  input = new Input(canvas);
  hud.onPlay(() => canvas.requestPointerLock?.());
  hud.onVisit(() => input.triggerInteract());
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === canvas) hud.hideLock();
    else hud.showLock();
  });

  window.OVERWORLD = { player, world, input, camera, scene, monuments, collectibles, get active() { return activeMonument; } };

  hud.setProgress(1, "Ready");
  hud.finishLoading();
  if (isTouch) hud.toast("Drag to look &middot; left stick to move &middot; tap a monument's <b>Visit</b>", 4200);
  else hud.showLock();
  hud.fadeControlsAfter(14000);

  renderer.setAnimationLoop(tick);
}

let blobShadow, waterRef;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  input?.update();
  const paused = !isTouch && !input.locked;
  if (paused) { input.move.x = 0; input.move.z = 0; input.consumeLook(); }

  if (player) {
    player.update(dt, input, camera);
    updateBlobShadow();

    // interaction: nearest monument within range
    if (!paused) handleInteraction();
  }

  // animate monuments
  for (const m of monuments) {
    const isActive = m === activeMonument;
    m.emblem.position.y = m.emblemBaseY + Math.sin(t * 1.6 + m.center.x) * 0.16;
    m.glow.position.y = m.emblem.position.y;
    const pulse = 0.6 + Math.sin(t * 3) * 0.12;
    m.glow.material.opacity = isActive ? 0.95 : 0.55;
    const s = isActive ? 1.95 + Math.sin(t * 6) * 0.08 : 1.7;
    m.emblem.scale.set(s, s, 1);
    m.ring.material.opacity = isActive ? 0.35 + Math.sin(t * 5) * 0.18 : 0;
  }
  if (beacon) { beacon.prism.position.y = world.plazaY + 5.2 + Math.sin(t * 1.2) * 0.2; beacon.glow.position.y = beacon.prism.position.y; }

  collectibles?.update(dt, t, player.position);

  // clouds drift + sky follows camera
  for (const c of clouds.children) { c.position.x += c.userData.speed * dt; if (c.position.x > 150) c.position.x = -150; }
  sky.position.copy(camera.position);
  if (waterRef) waterRef.position.y = Math.sin(t * 0.9) * 0.04;

  renderer.render(scene, camera);
}

function handleInteraction() {
  let best = null, bestD = Infinity;
  const px = player.position.x, pz = player.position.z;
  for (const m of monuments) {
    const d = Math.hypot(px - m.center.x, pz - m.center.z);
    if (d < m.radius && d < bestD) { bestD = d; best = m; }
  }
  if (best !== activeMonument) {
    activeMonument = best;
    if (best) hud.showPrompt(best.project); else hud.hidePrompt();
  }
  if (input.consumeInteract() && activeMonument) {
    window.open(activeMonument.project.url, "_blank", "noopener");
  }
  if (input.consumeRepo() && activeMonument?.project.repo) {
    window.open(repoUrl(activeMonument.project.repo), "_blank", "noopener");
  }
}

function updateBlobShadow() {
  if (!blobShadow) return;
  const gx = Math.floor(player.position.x), gz = Math.floor(player.position.z);
  const gy = world.columnTopY(gx, gz);
  blobShadow.position.set(player.position.x, gy + 0.02, player.position.z);
  const air = Math.max(0, player.position.y - gy);
  const k = Math.max(0.4, 1 - air * 0.12);
  blobShadow.scale.set(k, k, 1);
  blobShadow.material.opacity = 0.5 * k;
}

// ── helpers ──
function radialTexture(inner, outer) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function cloudTexture() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  const puff = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  [[40,40,20],[64,34,24],[88,42,18],[54,46,20],[78,46,16]].forEach(([x,y,r]) => puff(x,y,r));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function frame() { return new Promise((r) => requestAnimationFrame(() => r())); }

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
