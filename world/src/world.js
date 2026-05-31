// ── Voxel island world ──────────────────────────────────────────────
// Minecraft-style block grid + physics, surface-only meshing with
// per-vertex ambient occlusion + directional shading for that blocky
// Minecraft look, surfaced entirely with the Terraria atlas tiles.
import * as THREE from "three";

export const BLOCK = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5,
  LOG: 6, LEAVES: 7, PLANK: 8, PATH: 9, STONE_BRICK: 10,
  CAROLINA_BRICK: 11, MARBLE: 12, NAVY: 13, LANTERN: 14, GOLD: 15,
  SNOW: 16, FLOWER: 17,
};

// Which atlas tile each block shows on top / sides / bottom.
const FACE_TILES = {
  [BLOCK.GRASS]:          { top: "grass_top",    side: "grass_side",     bottom: "dirt" },
  [BLOCK.FLOWER]:         { top: "flower_grass", side: "grass_side",     bottom: "dirt" },
  [BLOCK.SNOW]:           { top: "snow_grass",   side: "snow_grass",     bottom: "dirt" },
  [BLOCK.DIRT]:           { top: "dirt",         side: "dirt",           bottom: "dirt" },
  [BLOCK.STONE]:          { top: "stone",        side: "stone",          bottom: "stone" },
  [BLOCK.SAND]:           { top: "sand",         side: "sand",           bottom: "sand" },
  [BLOCK.WATER]:          { top: "water",        side: "water",          bottom: "water" },
  [BLOCK.LOG]:            { top: "log_top",      side: "log_side",       bottom: "log_top" },
  [BLOCK.LEAVES]:         { top: "leaves",       side: "leaves",         bottom: "leaves" },
  [BLOCK.PLANK]:          { top: "plank",        side: "plank",          bottom: "plank" },
  [BLOCK.PATH]:           { top: "path",         side: "dirt",           bottom: "dirt" },
  [BLOCK.STONE_BRICK]:    { top: "stone_brick",  side: "stone_brick",    bottom: "stone_brick" },
  [BLOCK.CAROLINA_BRICK]: { top: "carolina_brick", side: "carolina_brick", bottom: "carolina_brick" },
  [BLOCK.MARBLE]:         { top: "marble",       side: "marble",         bottom: "marble" },
  [BLOCK.NAVY]:           { top: "navy_polished", side: "navy_polished", bottom: "navy_polished" },
  [BLOCK.LANTERN]:        { top: "lantern",      side: "lantern",        bottom: "lantern" },
  [BLOCK.GOLD]:           { top: "gold_block",   side: "gold_block",     bottom: "gold_block" },
};

// 6 cube faces, CCW corners, with atlas-uv bits (av:0=texture top) and
// vertex-offset bits used for both position and AO sampling.
const FACES = [
  { dir: "top",    n: [0, 1, 0],  corners: [ {o:[0,1,0],au:0,av:1}, {o:[0,1,1],au:0,av:0}, {o:[1,1,1],au:1,av:0}, {o:[1,1,0],au:1,av:1} ] },
  { dir: "bottom", n: [0, -1, 0], corners: [ {o:[0,0,0],au:0,av:0}, {o:[1,0,0],au:1,av:0}, {o:[1,0,1],au:1,av:1}, {o:[0,0,1],au:0,av:1} ] },
  { dir: "side",   n: [1, 0, 0],  corners: [ {o:[1,0,1],au:0,av:1}, {o:[1,1,1],au:0,av:0}, {o:[1,1,0],au:1,av:0}, {o:[1,0,0],au:1,av:1} ] },
  { dir: "side",   n: [-1, 0, 0], corners: [ {o:[0,0,0],au:0,av:1}, {o:[0,1,0],au:0,av:0}, {o:[0,1,1],au:1,av:0}, {o:[0,0,1],au:1,av:1} ] },
  { dir: "side",   n: [0, 0, 1],  corners: [ {o:[0,0,1],au:0,av:1}, {o:[0,1,1],au:0,av:0}, {o:[1,1,1],au:1,av:0}, {o:[1,0,1],au:1,av:1} ] },
  { dir: "side",   n: [0, 0, -1], corners: [ {o:[1,0,0],au:0,av:1}, {o:[1,1,0],au:0,av:0}, {o:[0,1,0],au:1,av:0}, {o:[0,0,0],au:1,av:1} ] },
];

// Per-face base brightness (Minecraft directional shading).
const FACE_SHADE = { top: 1.0, bottom: 0.5, "1,0,0": 0.82, "-1,0,0": 0.82, "0,0,1": 0.68, "0,0,-1": 0.68 };
const AO_TABLE = [0.5, 0.72, 0.86, 1.0]; // ao level 0..3 -> brightness

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

function makeNoise(seed) {
  const hash = (x, z) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed, 144665717);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise2 = (x, z) => {
    const xi = Math.floor(x), zi = Math.floor(z);
    const xf = x - xi, zf = z - zi;
    const u = smooth(xf), v = smooth(zf);
    const n00 = hash(xi, zi), n10 = hash(xi + 1, zi), n01 = hash(xi, zi + 1), n11 = hash(xi + 1, zi + 1);
    return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
  };
  const fbm = (x, z, oct = 4) => {
    let amp = 1, freq = 1, sum = 0, norm = 0;
    for (let o = 0; o < oct; o++) { sum += amp * noise2(x * freq, z * freq); norm += amp; amp *= 0.5; freq *= 2; }
    return sum / norm;
  };
  return { noise2, fbm, hash };
}

export class World {
  constructor(opts = {}) {
    this.SIZE = opts.size || 110;
    this.MAXY = opts.maxY || 44;
    this.SEA = opts.sea || 7;
    this.seed = opts.seed || 1337;
    this.cx = Math.floor(this.SIZE / 2);
    this.cz = Math.floor(this.SIZE / 2);
    this.plazaInner = opts.plazaInner || 26;
    this.plazaOuter = opts.plazaOuter || 33;
    this.plazaY = this.SEA + 2;
    this.voxels = new Uint8Array(this.SIZE * this.SIZE * this.MAXY);
    this.treePositions = [];
  }

  idx(x, y, z) { return x + z * this.SIZE + y * this.SIZE * this.SIZE; }
  inBounds(x, y, z) { return x >= 0 && x < this.SIZE && z >= 0 && z < this.SIZE && y >= 0 && y < this.MAXY; }
  get(x, y, z) { return this.inBounds(x, y, z) ? this.voxels[this.idx(x, y, z)] : BLOCK.AIR; }
  set(x, y, z, t) { if (this.inBounds(x, y, z)) this.voxels[this.idx(x, y, z)] = t; }

  isOpaque(x, y, z) { const t = this.get(x, y, z); return t !== BLOCK.AIR && t !== BLOCK.WATER; }
  isSolid(x, y, z) { return this.isOpaque(x, y, z); } // player collides with opaque only

  // Top standable surface y at a column (one above highest opaque block).
  columnTopY(x, z) {
    for (let y = this.MAXY - 1; y >= 0; y--) if (this.isOpaque(x, y, z)) return y + 1;
    return 0;
  }

  generate() {
    const { SIZE, SEA, cx, cz } = this;
    const ns = makeNoise(this.seed);
    const SEABED = 4, LAND = 15, ROUGH = 8;
    const maxR = SIZE * 0.5;
    const mtX = cx + 30, mtZ = cz - 30, mtR = 17, mtH = 16; // snowy peak in NE wilderness

    for (let z = 0; z < SIZE; z++) {
      for (let x = 0; x < SIZE; x++) {
        const d = Math.hypot(x - cx, z - cz) / maxR;          // 0 center -> ~1 edge
        const island = clamp(1.15 - d * 1.15, 0, 1);
        const hill = ns.fbm(x * 0.045, z * 0.045, 4);
        let h = Math.floor(SEABED + island * LAND + (hill - 0.5) * ROUGH * island);

        const dM = Math.hypot(x - mtX, z - mtZ) / mtR;
        if (dM < 1) h += Math.floor((1 - dM) * (1 - dM) * mtH);

        const dP = Math.hypot(x - cx, z - cz);
        let plaza = false;
        if (dP < this.plazaInner) { h = this.plazaY; plaza = true; }
        else if (dP < this.plazaOuter) {
          const t = (dP - this.plazaInner) / (this.plazaOuter - this.plazaInner);
          h = Math.round(lerp(this.plazaY, h, smoothstep(t)));
        }
        h = Math.max(1, Math.min(this.MAXY - 6, h));

        let surf;
        if (plaza) surf = BLOCK.MARBLE;
        else if (h <= SEA + 1) surf = BLOCK.SAND;
        else if (h >= SEA + 13) surf = BLOCK.SNOW;
        else surf = (ns.hash(x * 7, z * 13) < 0.08) ? BLOCK.FLOWER : BLOCK.GRASS;

        for (let y = 0; y <= h; y++) {
          let t;
          if (y === h) t = surf;
          else if (plaza && y >= h - 2) t = BLOCK.STONE_BRICK; // plaza foundation
          else if (y >= h - 3 && surf !== BLOCK.SAND) t = BLOCK.DIRT;
          else t = BLOCK.STONE;
          this.set(x, y, z, t);
        }
        if (h < SEA) for (let y = h + 1; y <= SEA; y++) this.set(x, y, z, BLOCK.WATER);

        if ((surf === BLOCK.GRASS || surf === BLOCK.FLOWER) && dP > this.plazaOuter + 2 && h > SEA + 1 && h < SEA + 12) {
          if (ns.hash(x * 911 + 7, z * 547 + 3) < 0.035) this.plantTree(x, h + 1, z, ns);
        }
      }
    }
  }

  plantTree(x, baseY, z, ns) {
    const th = 4 + Math.floor(ns.hash(x * 3 + 1, z * 5 + 2) * 3); // 4..6
    for (let i = 0; i < th; i++) this.set(x, baseY + i, z, BLOCK.LOG);
    const topY = baseY + th;
    for (let dy = -1; dy <= 1; dy++) {
      const r = dy === 1 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && dy < 1) continue; // round corners
        const yy = topY + dy;
        if (this.get(x + dx, yy, z + dz) === BLOCK.AIR) this.set(x + dx, yy, z + dz, BLOCK.LEAVES);
      }
    }
    this.set(x, topY + 1, z, BLOCK.LEAVES);
    this.treePositions.push([x, baseY, z]);
  }

  // Stamp a filled disc of one block type at height y (monument footprints/paths).
  stampDisc(x0, z0, r, y, type) {
    for (let z = z0 - r; z <= z0 + r; z++)
      for (let x = x0 - r; x <= x0 + r; x++)
        if (Math.hypot(x - x0, z - z0) <= r + 0.25) this.set(x, y, z, type);
  }

  // ── Meshing ───────────────────────────────────────────────────────
  build(atlas) {
    const op = { pos: [], norm: [], uv: [], col: [], idx: [] };
    const wa = { pos: [], norm: [], uv: [], col: [], idx: [] };
    const { tiles } = atlas;

    const pushFace = (buf, x, y, z, face, tileName, withAO) => {
      const rect = tiles[tileName];
      const base = buf.pos.length / 3;
      const shadeKey = face.dir === "top" ? "top" : face.dir === "bottom" ? "bottom" : face.n.join(",");
      const shade = FACE_SHADE[shadeKey] ?? 0.8;
      const nAxis = face.n[0] !== 0 ? 0 : face.n[1] !== 0 ? 1 : 2;
      const ax = []; for (let a = 0; a < 3; a++) if (a !== nAxis) ax.push(a);

      for (const c of face.corners) {
        buf.pos.push(x + c.o[0], y + c.o[1], z + c.o[2]);
        buf.norm.push(face.n[0], face.n[1], face.n[2]);
        buf.uv.push(c.au ? rect.u1 : rect.u0, c.av ? rect.v1 : rect.v0);
        let bright = shade;
        if (withAO) {
          const nb = [x + face.n[0], y + face.n[1], z + face.n[2]];
          const sgn0 = c.o[ax[0]] === 1 ? 1 : -1;
          const sgn1 = c.o[ax[1]] === 1 ? 1 : -1;
          const at = (m0, m1) => {
            const p = [nb[0], nb[1], nb[2]];
            p[ax[0]] += m0; p[ax[1]] += m1;
            return this.isOpaque(p[0], p[1], p[2]) ? 1 : 0;
          };
          const s1 = at(sgn0, 0), s2 = at(0, sgn1), cc = at(sgn0, sgn1);
          const ao = (s1 && s2) ? 0 : 3 - (s1 + s2 + cc);
          bright *= AO_TABLE[ao];
        }
        buf.col.push(bright, bright, bright);
      }
      buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };

    for (let y = 0; y < this.MAXY; y++) {
      for (let z = 0; z < this.SIZE; z++) {
        for (let x = 0; x < this.SIZE; x++) {
          const t = this.get(x, y, z);
          if (t === BLOCK.AIR) continue;
          const isWater = t === BLOCK.WATER;
          const tilesFor = FACE_TILES[t];
          for (const face of FACES) {
            const nx = x + face.n[0], ny = y + face.n[1], nz = z + face.n[2];
            const nt = this.get(nx, ny, nz);
            const tile = face.dir === "top" ? tilesFor.top : face.dir === "bottom" ? tilesFor.bottom : tilesFor.side;
            if (isWater) {
              if (nt !== BLOCK.AIR) continue;                  // expose water to air only
              pushFace(wa, x, y, z, face, tile, false);
            } else {
              if (nt !== BLOCK.AIR && nt !== BLOCK.WATER) continue; // hidden by opaque neighbour
              pushFace(op, x, y, z, face, tile, true);
            }
          }
        }
      }
    }

    const makeMesh = (buf, material) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(buf.pos, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(buf.norm, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(buf.uv, 2));
      g.setAttribute("color", new THREE.Float32BufferAttribute(buf.col, 3));
      g.setIndex(buf.idx);
      g.computeBoundingSphere();
      return new THREE.Mesh(g, material);
    };

    const opaqueMat = new THREE.MeshLambertMaterial({ map: atlas.texture, vertexColors: true, side: THREE.DoubleSide });
    const waterMat = new THREE.MeshLambertMaterial({
      map: atlas.texture, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide,
    });

    this.opaqueMesh = makeMesh(op, opaqueMat);
    this.waterMesh = makeMesh(wa, waterMat);
    this.faceCount = (op.idx.length + wa.idx.length) / 6;
    return { opaqueMesh: this.opaqueMesh, waterMesh: this.waterMesh };
  }
}
