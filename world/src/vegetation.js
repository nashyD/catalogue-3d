// ── Vegetation ──────────────────────────────────────────────────────
// Instanced cross-billboard flora (grass tufts, ferns, flowers, desert
// shrubs) scattered by biome, with a lightweight GPU wind sway injected
// into a Lambert material via onBeforeCompile.
import * as THREE from "three";
import { BIOME, BLOCK } from "./world.js";

function pixTex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  return t;
}

// plants are drawn upright (base at canvas bottom); default flipY maps base -> uv.y 0 (ground)
function grassTex(col1, col2) {
  return pixTex(32, (ctx, s) => {
    for (let b = 0; b < 7; b++) {
      const x = 3 + b * 4 + ((b * 7) % 3);
      const top = 3 + (b % 3) * 4;
      ctx.strokeStyle = b % 2 ? col2 : col1; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, s - 1); ctx.quadraticCurveTo(x + (b % 2 ? 3 : -3), (s + top) / 2, x + (b % 2 ? 5 : -5), top); ctx.stroke();
    }
  });
}
function fernTex() {
  return pixTex(32, (ctx, s) => {
    ctx.strokeStyle = "#2f6b34"; ctx.lineWidth = 2;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath(); ctx.moveTo(16, s - 1); ctx.quadraticCurveTo(16 + f * 10, 10, 16 + f * 14, 4); ctx.stroke();
    }
    ctx.strokeStyle = "#3f8f48"; ctx.lineWidth = 1;
    for (let y = 8; y < 26; y += 4) { ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(16 - 6, y - 3); ctx.moveTo(16, y); ctx.lineTo(16 + 6, y - 3); ctx.stroke(); }
  });
}
function flowerTex(petal) {
  return pixTex(32, (ctx, s) => {
    ctx.strokeStyle = "#3f8f48"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(16, s - 1); ctx.lineTo(16, 12); ctx.stroke();
    ctx.fillStyle = "#3f8f48"; ctx.fillRect(13, 18, 6, 2);
    ctx.fillStyle = petal;
    for (const [dx, dy] of [[0,-6],[5,-2],[-5,-2],[3,3],[-3,3]]) { ctx.beginPath(); ctx.arc(16 + dx, 9 + dy, 3.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#f7e98a"; ctx.beginPath(); ctx.arc(16, 9, 2.2, 0, 7); ctx.fill();
  });
}
function shrubTex() {
  return pixTex(32, (ctx, s) => {
    ctx.strokeStyle = "#8a7a4a"; ctx.lineWidth = 2;
    for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(16, s - 1); ctx.quadraticCurveTo(16 + f * 7, 14, 16 + f * 11, 7); ctx.stroke(); }
    ctx.strokeStyle = "#9c8c58"; ctx.lineWidth = 1;
    for (let y = 12; y < 26; y += 5) { ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(16 - 5, y - 4); ctx.moveTo(16, y); ctx.lineTo(16 + 5, y - 4); ctx.stroke(); }
  });
}

function crossGeometry() {
  const g = new THREE.BufferGeometry();
  const v = [], uv = [], n = [], idx = [];
  const quad = (pts) => {
    const b = v.length / 3;
    for (const p of pts) v.push(p[0], p[1], p[2]);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    for (let i = 0; i < 4; i++) n.push(0, 1, 0);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  quad([[-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0]]);
  quad([[0, 0, -0.5], [0, 0, 0.5], [0, 1, 0.5], [0, 1, -0.5]]);
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setIndex(idx);
  return g;
}

export function createVegetation(world, scene) {
  const windUniforms = [];
  const windPatch = (m) => {
    m.onBeforeCompile = (sh) => {
      const u = { value: 0 };
      sh.uniforms.u_time = u;
      windUniforms.push(u);
      sh.vertexShader = "uniform float u_time;\n" + sh.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
         float sway = sin(u_time * 1.6 + ip.x * 0.6 + ip.z * 0.6) * 0.14 * position.y;
         transformed.x += sway; transformed.z += sway * 0.5;`
      );
    };
  };
  const geo = crossGeometry();
  const mat = (tex) => { const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); windPatch(m); return m; };

  const types = {
    grass:   { mat: mat(grassTex("#5BA845", "#6FBE54")), data: [], cap: 7000, h: [0.6, 1.0] },
    fern:    { mat: mat(fernTex()),                      data: [], cap: 1600, h: [0.7, 1.1] },
    flowerR: { mat: mat(flowerTex("#d05a6a")),           data: [], cap: 1100, h: [0.7, 1.0] },
    flowerB: { mat: mat(flowerTex("#7BB8E0")),           data: [], cap: 1100, h: [0.7, 1.0] },
    shrub:   { mat: mat(shrubTex()),                     data: [], cap: 1200, h: [0.6, 0.95] },
  };

  const h2 = (x, z) => { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  for (let z = 0; z < world.SIZE; z++) {
    for (let x = 0; x < world.SIZE; x++) {
      const dP = Math.hypot(x - world.cx, z - world.cz);
      if (dP < world.plazaInner + 2) continue;
      const biome = world.getBiome(x, z);
      const sy = world.surfaceTop(x, z);
      if (sy <= world.SEA) continue;
      if (world.get(x, sy + 1, z) !== BLOCK.AIR) continue;       // occupied (tree/cactus)
      const surf = world.get(x, sy, z);
      const r = h2(x * 3 + 1, z * 7 + 5);
      let key = null;
      if ((biome === BIOME.FOREST || biome === BIOME.PLAINS) && (surf === BLOCK.GRASS || surf === BLOCK.FLOWER)) {
        const dense = biome === BIOME.FOREST ? 0.34 : 0.2;
        if (r < dense) key = "grass";
        else if (r < dense + 0.06) key = "fern";
        else if (r < dense + 0.085) key = (h2(x, z) < 0.5 ? "flowerR" : "flowerB");
      } else if (biome === BIOME.DESERT && surf === BLOCK.SAND) {
        if (r < 0.03) key = "shrub";
      }
      if (!key) continue;
      const t = types[key];
      if (t.data.length >= t.cap) continue;
      const yaw = h2(x * 5 + 2, z * 9) * Math.PI * 2;
      const sc = t.h[0] + h2(x * 11, z * 13 + 3) * (t.h[1] - t.h[0]);
      t.data.push({ x: x + 0.5, y: sy + 1, z: z + 0.5, yaw, sc });
    }
  }

  const dummy = new THREE.Object3D();
  const meshes = [];
  for (const key in types) {
    const t = types[key];
    if (!t.data.length) continue;
    const mesh = new THREE.InstancedMesh(geo, t.mat, t.data.length);
    mesh.castShadow = false; mesh.receiveShadow = false;
    t.data.forEach((d, i) => {
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, d.yaw, 0);
      dummy.scale.set(d.sc * 1.1, d.sc, d.sc * 1.1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
    meshes.push(mesh);
  }

  const total = Object.values(types).reduce((s, t) => s + t.data.length, 0);
  return { meshes, count: total, update(t) { for (const u of windUniforms) u.value = t; } };
}
