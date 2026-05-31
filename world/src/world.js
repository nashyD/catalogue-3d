// ── Voxel island world ──────────────────────────────────────────────
// Minecraft-style block grid + physics, surface-only meshing with
// per-vertex ambient occlusion + directional shading. Now larger, with
// biomes (forest / plains / desert / snowy peaks / beaches), inland
// lakes, and varied flora — all surfaced with the Terraria atlas tiles.
import * as THREE from "three";

export const BLOCK = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5,
  LOG: 6, LEAVES: 7, PLANK: 8, PATH: 9, STONE_BRICK: 10,
  CAROLINA_BRICK: 11, MARBLE: 12, NAVY: 13, LANTERN: 14, GOLD: 15,
  SNOW: 16, FLOWER: 17, PINE: 18, CACTUS: 19, SANDSTONE: 20,
};

export const BIOME = { OCEAN: 0, BEACH: 1, PLAINS: 2, FOREST: 3, DESERT: 4, SNOW: 5, PLAZA: 6 };

const FACE_TILES = {
  [BLOCK.GRASS]:          { top: "grass_top",    side: "grass_side",     bottom: "dirt" },
  [BLOCK.FLOWER]:         { top: "flower_grass", side: "grass_side",     bottom: "dirt" },
  [BLOCK.SNOW]:           { top: "snow",         side: "snow_side",      bottom: "dirt" },
  [BLOCK.DIRT]:           { top: "dirt",         side: "dirt",           bottom: "dirt" },
  [BLOCK.STONE]:          { top: "stone",        side: "stone",          bottom: "stone" },
  [BLOCK.SAND]:           { top: "sand",         side: "sand",           bottom: "sand" },
  [BLOCK.SANDSTONE]:      { top: "sandstone",    side: "sandstone",      bottom: "sandstone" },
  [BLOCK.WATER]:          { top: "water",        side: "water",          bottom: "water" },
  [BLOCK.LOG]:            { top: "log_top",      side: "log_side",       bottom: "log_top" },
  [BLOCK.LEAVES]:         { top: "leaves",       side: "leaves",         bottom: "leaves" },
  [BLOCK.PINE]:           { top: "pine_leaves",  side: "pine_leaves",    bottom: "pine_leaves" },
  [BLOCK.CACTUS]:         { top: "cactus",       side: "cactus",         bottom: "cactus" },
  [BLOCK.PLANK]:          { top: "plank",        side: "plank",          bottom: "plank" },
  [BLOCK.PATH]:           { top: "path",         side: "dirt",           bottom: "dirt" },
  [BLOCK.STONE_BRICK]:    { top: "stone_brick",  side: "stone_brick",    bottom: "stone_brick" },
  [BLOCK.CAROLINA_BRICK]: { top: "carolina_brick", side: "carolina_brick", bottom: "carolina_brick" },
  [BLOCK.MARBLE]:         { top: "marble",       side: "marble",         bottom: "marble" },
  [BLOCK.NAVY]:           { top: "navy_polished", side: "navy_polished", bottom: "navy_polished" },
  [BLOCK.LANTERN]:        { top: "lantern",      side: "lantern",        bottom: "lantern" },
  [BLOCK.GOLD]:           { top: "gold_block",   side: "gold_block",     bottom: "gold_block" },
};

const FACES = [
  { dir: "top",    n: [0, 1, 0],  corners: [ {o:[0,1,0],au:0,av:1}, {o:[0,1,1],au:0,av:0}, {o:[1,1,1],au:1,av:0}, {o:[1,1,0],au:1,av:1} ] },
  { dir: "bottom", n: [0, -1, 0], corners: [ {o:[0,0,0],au:0,av:0}, {o:[1,0,0],au:1,av:0}, {o:[1,0,1],au:1,av:1}, {o:[0,0,1],au:0,av:1} ] },
  { dir: "side",   n: [1, 0, 0],  corners: [ {o:[1,0,1],au:0,av:1}, {o:[1,1,1],au:0,av:0}, {o:[1,1,0],au:1,av:0}, {o:[1,0,0],au:1,av:1} ] },
  { dir: "side",   n: [-1, 0, 0], corners: [ {o:[0,0,0],au:0,av:1}, {o:[0,1,0],au:0,av:0}, {o:[0,1,1],au:1,av:0}, {o:[0,0,1],au:1,av:1} ] },
  { dir: "side",   n: [0, 0, 1],  corners: [ {o:[0,0,1],au:0,av:1}, {o:[0,1,1],au:0,av:0}, {o:[1,1,1],au:1,av:0}, {o:[1,0,1],au:1,av:1} ] },
  { dir: "side",   n: [0, 0, -1], corners: [ {o:[1,0,0],au:0,av:1}, {o:[1,1,0],au:0,av:0}, {o:[0,1,0],au:1,av:0}, {o:[0,0,0],au:1,av:1} ] },
];

const FACE_SHADE = { top: 1.0, bottom: 0.5, "1,0,0": 0.82, "-1,0,0": 0.82, "0,0,1": 0.68, "0,0,-1": 0.68 };
const AO_TABLE = [0.5, 0.72, 0.86, 1.0];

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
    this.SIZE = opts.size || 160;
    this.MAXY = opts.maxY || 56;
    this.SEA = opts.sea || 9;
    this.seed = opts.seed || 41071;
    this.cx = Math.floor(this.SIZE / 2);
    this.cz = Math.floor(this.SIZE / 2);
    this.plazaInner = opts.plazaInner || 26;
    this.plazaOuter = opts.plazaOuter || 34;
    this.plazaY = this.SEA + 2;
    this.voxels = new Uint8Array(this.SIZE * this.SIZE * this.MAXY);
    this.biomeMap = new Uint8Array(this.SIZE * this.SIZE);
    this.surface = new Int16Array(this.SIZE * this.SIZE);   // top solid y per column
    this.treePositions = [];
    // inland lakes (centre x,z,radius,depth) — placed in the wilderness
    this.lakes = [
      { x: this.cx - 38, z: this.cz + 30, r: 13, d: 7 },
      { x: this.cx + 34, z: this.cz + 34, r: 10, d: 6 },
    ];
    // tall peaks for snow
    this.peaks = [
      { x: this.cx + 44, z: this.cz - 40, r: 22, h: 26 },
      { x: this.cx - 46, z: this.cz - 30, r: 16, h: 18 },
    ];
  }

  idx(x, y, z) { return x + z * this.SIZE + y * this.SIZE * this.SIZE; }
  idx2(x, z) { return x + z * this.SIZE; }
  inBounds(x, y, z) { return x >= 0 && x < this.SIZE && z >= 0 && z < this.SIZE && y >= 0 && y < this.MAXY; }
  get(x, y, z) { return this.inBounds(x, y, z) ? this.voxels[this.idx(x, y, z)] : BLOCK.AIR; }
  set(x, y, z, t) { if (this.inBounds(x, y, z)) this.voxels[this.idx(x, y, z)] = t; }

  isOpaque(x, y, z) { const t = this.get(x, y, z); return t !== BLOCK.AIR && t !== BLOCK.WATER; }
  isSolid(x, y, z) { return this.isOpaque(x, y, z); }
  isWater(x, y, z) { return this.get(x, y, z) === BLOCK.WATER; }
  getBiome(x, z) { return this.inBounds(x, 0, z) ? this.biomeMap[this.idx2(x, z)] : BIOME.OCEAN; }
  surfaceTop(x, z) { return this.inBounds(x, 0, z) ? this.surface[this.idx2(x, z)] : 0; }
  get waterY() { return this.SEA + 1; }      // world-space top of the water surface

  columnTopY(x, z) {
    for (let y = this.MAXY - 1; y >= 0; y--) if (this.isOpaque(x, y, z)) return y + 1;
    return 0;
  }

  generate() {
    const { SIZE, SEA, cx, cz } = this;
    const ns = makeNoise(this.seed);
    const SEABED = 5, LAND = 22, ROUGH = 7;
    const maxR = SIZE * 0.5;

    for (let z = 0; z < SIZE; z++) {
      for (let x = 0; x < SIZE; x++) {
        const d = Math.hypot(x - cx, z - cz) / maxR;
        const island = clamp(1.12 - d * 1.05, 0, 1);
        const hill = ns.fbm(x * 0.035, z * 0.035, 5);
        let h = Math.floor(SEABED + island * LAND + (hill - 0.5) * ROUGH * (0.4 + island));

        // peaks
        for (const pk of this.peaks) {
          const dp = Math.hypot(x - pk.x, z - pk.z) / pk.r;
          if (dp < 1) h += Math.floor(Math.pow(1 - dp, 1.7) * pk.h);
        }
        // inland lakes — carve a basin to an absolute floor below sea level
        for (const lk of this.lakes) {
          const dl = Math.hypot(x - lk.x, z - lk.z) / lk.r;
          if (dl < 1) { const floor = SEA - 1 - Math.floor((1 - dl) * lk.d); h = Math.min(h, floor); }
        }

        const dP = Math.hypot(x - cx, z - cz);
        let plaza = false;
        if (dP < this.plazaInner) { h = this.plazaY; plaza = true; }
        else if (dP < this.plazaOuter) {
          const t = (dP - this.plazaInner) / (this.plazaOuter - this.plazaInner);
          h = Math.round(lerp(this.plazaY, h, smoothstep(t)));
        }
        h = Math.max(1, Math.min(this.MAXY - 6, h));

        // ── biome ──
        const temp = ns.fbm(x * 0.012 + 70, z * 0.012, 3);
        const moist = ns.fbm(x * 0.012, z * 0.012 + 130, 3);
        let biome;
        if (plaza) biome = BIOME.PLAZA;
        else if (h <= SEA) biome = BIOME.OCEAN;
        else if (h <= SEA + 1) biome = BIOME.BEACH;
        else if (h >= SEA + 15) biome = BIOME.SNOW;
        else if (temp > 0.6 && moist < 0.42) biome = BIOME.DESERT;
        else if (moist > 0.5) biome = BIOME.FOREST;
        else biome = BIOME.PLAINS;
        this.biomeMap[this.idx2(x, z)] = biome;
        this.surface[this.idx2(x, z)] = h;

        // surface + subsurface materials
        let surf, sub = BLOCK.DIRT;
        switch (biome) {
          case BIOME.PLAZA: surf = BLOCK.MARBLE; break;
          case BIOME.OCEAN:
          case BIOME.BEACH: surf = BLOCK.SAND; sub = BLOCK.SAND; break;
          case BIOME.DESERT: surf = BLOCK.SAND; sub = BLOCK.SANDSTONE; break;
          case BIOME.SNOW: surf = BLOCK.SNOW; sub = BLOCK.STONE; break;
          case BIOME.FOREST: surf = (ns.hash(x * 7, z * 13) < 0.05) ? BLOCK.FLOWER : BLOCK.GRASS; break;
          default: surf = (ns.hash(x * 7, z * 13) < 0.1) ? BLOCK.FLOWER : BLOCK.GRASS; break;
        }

        for (let y = 0; y <= h; y++) {
          let t;
          if (y === h) t = surf;
          else if (plaza && y >= h - 2) t = BLOCK.STONE_BRICK;
          else if (y >= h - 3) t = sub;
          else t = BLOCK.STONE;
          this.set(x, y, z, t);
        }
        if (h < SEA) for (let y = h + 1; y <= SEA; y++) this.set(x, y, z, BLOCK.WATER);

        // flora by biome
        if (dP > this.plazaOuter + 2) this._flora(x, z, h, biome, ns);
      }
    }
  }

  _flora(x, z, h, biome, ns) {
    const r = ns.hash(x * 911 + 7, z * 547 + 3);
    if (biome === BIOME.FOREST && r < 0.075) this.plantTree(x, h + 1, z, ns, false);
    else if (biome === BIOME.PLAINS && r < 0.02) this.plantTree(x, h + 1, z, ns, false);
    else if (biome === BIOME.SNOW && h < this.SEA + 22 && r < 0.05) this.plantTree(x, h + 1, z, ns, true);
    else if (biome === BIOME.DESERT && r < 0.025) this.plantCactus(x, h + 1, z, ns);
  }

  plantTree(x, baseY, z, ns, pine) {
    const th = (pine ? 5 : 4) + Math.floor(ns.hash(x * 3 + 1, z * 5 + 2) * 3);
    for (let i = 0; i < th; i++) this.set(x, baseY + i, z, BLOCK.LOG);
    const topY = baseY + th;
    const leaf = pine ? BLOCK.PINE : BLOCK.LEAVES;
    if (pine) {
      // conical canopy
      let r = 2;
      for (let dy = -3; dy <= 1; dy++) {
        const yy = topY + dy;
        for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= r && this.get(x + dx, yy, z + dz) === BLOCK.AIR)
            this.set(x + dx, yy, z + dz, leaf);
        }
        r = dy >= 0 ? 0 : r - (dy % 2 === 0 ? 1 : 0);
        if (r < 0) r = 0;
      }
      this.set(x, topY + 2, z, leaf);
    } else {
      for (let dy = -1; dy <= 1; dy++) {
        const rr = dy === 1 ? 1 : 2;
        for (let dx = -rr; dx <= rr; dx++) for (let dz = -rr; dz <= rr; dz++) {
          if (Math.abs(dx) === rr && Math.abs(dz) === rr && dy < 1) continue;
          const yy = topY + dy;
          if (this.get(x + dx, yy, z + dz) === BLOCK.AIR) this.set(x + dx, yy, z + dz, leaf);
        }
      }
      this.set(x, topY + 1, z, leaf);
    }
    this.treePositions.push([x, baseY, z]);
  }

  plantCactus(x, baseY, z, ns) {
    const ch = 2 + Math.floor(ns.hash(x * 13 + 4, z * 17 + 9) * 3);
    for (let i = 0; i < ch; i++) this.set(x, baseY + i, z, BLOCK.CACTUS);
  }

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
          const at = (m0, m1) => { const p = [nb[0], nb[1], nb[2]]; p[ax[0]] += m0; p[ax[1]] += m1; return this.isOpaque(p[0], p[1], p[2]) ? 1 : 0; };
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
              if (face.dir !== "top" || nt !== BLOCK.AIR) continue;   // only the water surface
              pushFace(wa, x, y, z, face, tile, false);
            } else {
              if (nt !== BLOCK.AIR && nt !== BLOCK.WATER) continue;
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
    const waterMat = new THREE.MeshLambertMaterial({ map: atlas.texture, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });

    this.opaqueMesh = makeMesh(op, opaqueMat);
    this.opaqueMesh.castShadow = true;
    this.opaqueMesh.receiveShadow = true;
    this.waterMesh = makeMesh(wa, waterMat);
    this.faceCount = (op.idx.length + wa.idx.length) / 6;
    return { opaqueMesh: this.opaqueMesh, waterMesh: this.waterMesh };
  }
}
