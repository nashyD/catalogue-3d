// ── Terraria-style procedural texture atlas ─────────────────────────
// Minecraft geometry, Terraria appearance: hand-painted pixel-art tiles
// in Terraria's warm, painterly palette, packed into one atlas texture
// sampled with NearestFilter so every texel stays crisp.
import * as THREE from "three";

const TILE = 32;          // source pixels per tile (richer than MC's 16 for Terraria detail)
const COLS = 8;           // atlas grid
const ROWS = 8;
const ATLAS_W = TILE * COLS;
const ATLAS_H = TILE * ROWS;

// Deterministic PRNG so the "hand-placed" speckles look the same every load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tile registry: name -> {col,row}. Order = paint order; index assigned here.
const TILE_NAMES = [
  "grass_top", "grass_side", "dirt", "stone", "sand",
  "plank", "log_side", "log_top", "leaves", "water",
  "path", "stone_brick", "carolina_brick", "marble", "navy_polished",
  "lantern", "gold_block", "snow_grass", "flower_grass",
  "sandstone", "snow", "pine_leaves", "cactus", "snow_side",
];

const slotOf = (i) => ({ col: i % COLS, row: Math.floor(i / COLS) });

export function buildAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const tiles = {}; // name -> uv rect {u0,v0,u1,v1} (v0=top edge, flipY=false)

  TILE_NAMES.forEach((name, i) => {
    const { col, row } = slotOf(i);
    const ox = col * TILE;
    const oy = row * TILE;
    const rand = mulberry32(0x9e37 + i * 2654435761);

    // px paints one source pixel inside this tile.
    const px = (x, y, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    };
    const fill = (color) => { ctx.fillStyle = color; ctx.fillRect(ox, oy, TILE, TILE); };
    // scatter: probabilistically recolor pixels for a painterly grain
    const scatter = (colors, density) => {
      for (let y = 0; y < TILE; y++)
        for (let x = 0; x < TILE; x++)
          if (rand() < density) px(x, y, colors[(rand() * colors.length) | 0]);
    };

    paintTile(name, { px, fill, scatter, rand });

    // Half-texel inset kills atlas bleeding under NearestFilter.
    const eps = 0.5 / ATLAS_W;
    tiles[name] = {
      u0: ox / ATLAS_W + eps,
      u1: (ox + TILE) / ATLAS_W - eps,
      v0: oy / ATLAS_H + eps,        // top edge (flipY = false)
      v1: (oy + TILE) / ATLAS_H - eps,
    };
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return { texture, tiles, TILE, ATLAS_W, ATLAS_H };
}

// ── Per-tile painters ───────────────────────────────────────────────
function paintTile(name, p) {
  switch (name) {
    case "grass_top": {
      p.fill("#5BA845");
      p.scatter(["#67B84F", "#4E9439", "#7BC95A", "#3E7A2E"], 0.55);
      // a few bright blades
      for (let n = 0; n < 26; n++) {
        const x = (p.rand() * TILE) | 0, y = (p.rand() * TILE) | 0;
        p.px(x, y, "#8FD96B");
        if (p.rand() < 0.5) p.px(x, Math.max(0, y - 1), "#A3E587");
      }
      // sparse dark clumps
      for (let n = 0; n < 14; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#356B27");
      break;
    }
    case "snow_grass": {
      p.fill("#E9F1F4");
      p.scatter(["#FFFFFF", "#D7E4EA", "#C3D6E0"], 0.4);
      for (let n = 0; n < 10; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#B6CDD9");
      break;
    }
    case "flower_grass": {
      p.fill("#5BA845");
      p.scatter(["#67B84F", "#4E9439", "#7BC95A"], 0.5);
      // little carolina + gold flowers
      const fl = ["#7BB8E0", "#a8d1ed", "#c9b896", "#e8e0d4"];
      for (let n = 0; n < 7; n++) {
        const x = 3 + ((p.rand() * (TILE - 6)) | 0), y = 3 + ((p.rand() * (TILE - 6)) | 0);
        const c = fl[(p.rand() * fl.length) | 0];
        p.px(x, y, "#f7e98a"); p.px(x - 1, y, c); p.px(x + 1, y, c); p.px(x, y - 1, c); p.px(x, y + 1, c);
      }
      break;
    }
    case "grass_side": {
      // dirt body
      p.fill("#7A5230");
      p.scatter(["#5E3D22", "#946540", "#6B4226"], 0.5);
      // green top band with a jagged fringe dripping into the dirt
      for (let x = 0; x < TILE; x++) {
        const h = 7 + ((p.rand() * 4) | 0);
        for (let y = 0; y < h; y++) {
          const g = y < 2 ? "#67B84F" : y < h - 2 ? "#5BA845" : "#4E9439";
          p.px(x, y, g);
        }
        if (p.rand() < 0.4) p.px(x, h, "#4E9439");      // occasional drip
        if (p.rand() < 0.2) p.px(x, h + 1, "#3E7A2E");
        if (p.rand() < 0.5) p.px(x, 0, "#7BC95A");      // bright crown
      }
      break;
    }
    case "dirt": {
      p.fill("#7A5230");
      p.scatter(["#5E3D22", "#946540", "#6B4226", "#86603A"], 0.6);
      for (let n = 0; n < 10; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#43301C");
      break;
    }
    case "path": {
      p.fill("#8A6A44");
      p.scatter(["#7A5A38", "#9C7C52", "#6E4F30"], 0.5);
      // pebbles
      for (let n = 0; n < 9; n++) {
        const x = (p.rand() * (TILE - 2)) | 0, y = (p.rand() * (TILE - 2)) | 0;
        p.px(x, y, "#B49B73"); p.px(x + 1, y, "#9C835B"); p.px(x, y + 1, "#9C835B");
      }
      break;
    }
    case "stone": {
      p.fill("#6E6E7A");
      p.scatter(["#5C5C68", "#7E7E8A", "#646470"], 0.55);
      // cracks
      p.rand(); let cx = 6 + ((p.rand() * 6) | 0), cy = 4;
      for (; cy < TILE - 3; cy++) { p.px(cx, cy, "#4C4C58"); if (p.rand() < 0.5) cx += p.rand() < 0.5 ? 1 : -1; cx = Math.max(1, Math.min(TILE - 2, cx)); }
      for (let n = 0; n < 6; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#8A8A96");
      break;
    }
    case "sand": {
      p.fill("#E2CE8E");
      p.scatter(["#EEDFA8", "#C9B36E", "#D8C480"], 0.5);
      for (let n = 0; n < 8; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#B89E5C");
      break;
    }
    case "plank": {
      p.fill("#9C6B3E");
      // horizontal grain
      p.scatter(["#8A5D34", "#A8784A", "#915F38"], 0.4);
      // plank seams every 8px
      for (let y = 0; y < TILE; y += 8) for (let x = 0; x < TILE; x++) p.px(x, y, "#5E3F23");
      // staggered vertical end-seams
      for (let y = 0; y < TILE; y += 8) { const sx = (y % 16 === 0) ? 10 : 22; for (let yy = y; yy < y + 8; yy++) p.px(sx, yy, "#6F4A29"); }
      // nails
      for (let y = 2; y < TILE; y += 8) { p.px(3, y, "#3E2A18"); p.px(TILE - 4, y, "#3E2A18"); }
      break;
    }
    case "log_side": {
      p.fill("#6E4A2C");
      for (let x = 0; x < TILE; x++) {
        const streak = p.rand();
        for (let y = 0; y < TILE; y++) {
          if (streak < 0.33) p.px(x, y, "#543920");
          else if (streak > 0.7 && p.rand() < 0.5) p.px(x, y, "#815A37");
        }
      }
      // bark ridges
      for (let x = 2; x < TILE; x += 6) for (let y = 0; y < TILE; y++) if (p.rand() < 0.7) p.px(x, y, "#3E2A18");
      break;
    }
    case "log_top": {
      p.fill("#8A5E38");
      const cx = TILE / 2, cy = TILE / 2;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        const d = Math.hypot(x - cx, y - cy);
        const ring = Math.sin(d * 1.5) > 0.4;
        if (ring) p.px(x, y, "#6F4A29");
      }
      p.px(cx | 0, cy | 0, "#543920");
      break;
    }
    case "leaves": {
      p.fill("#3F8F3A");
      p.scatter(["#2E6E2A", "#5BB04F", "#357E31", "#4AA043"], 0.7);
      // darker outlined clusters for that layered Terraria canopy
      for (let n = 0; n < 8; n++) {
        const x = (p.rand() * TILE) | 0, y = (p.rand() * TILE) | 0;
        p.px(x, y, "#245C20"); p.px(x + 1, y, "#245C20"); p.px(x, y + 1, "#245C20");
        p.px(x - 1, y - 1, "#6BBF5C");
      }
      break;
    }
    case "water": {
      p.fill("#2C6CA8");
      p.scatter(["#2766A0", "#3E84C4", "#2C6CA8"], 0.5);
      // wave highlights
      for (let y = 3; y < TILE; y += 7) for (let x = 0; x < TILE; x++) if ((x + ((y * 3) | 0)) % 5 === 0) p.px(x, y, "#5CA0DC");
      break;
    }
    case "stone_brick": {
      // bluish-grey brick ties to TSD steel
      p.fill("#5A6472");
      p.scatter(["#4E5866", "#66707E", "#525C6A"], 0.4);
      const mortar = "#3C4654";
      for (let y = 0; y < TILE; y += 8) for (let x = 0; x < TILE; x++) p.px(x, y, mortar);
      for (let band = 0; band < TILE / 8; band++) {
        const off = band % 2 === 0 ? 0 : 8;
        for (let x = off; x < TILE; x += 16) for (let y = band * 8; y < band * 8 + 8; y++) p.px(x % TILE, y, mortar);
      }
      // highlight top edge of bricks
      for (let y = 1; y < TILE; y += 8) for (let x = 0; x < TILE; x++) if (p.rand() < 0.6) p.px(x, y, "#6E7886");
      break;
    }
    case "carolina_brick": {
      p.fill("#2c5f8a");
      p.scatter(["#27557D", "#346C9A", "#2c5f8a"], 0.4);
      // carolina inlay diamond
      const c = TILE / 2;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        if (Math.abs(x - c) + Math.abs(y - c) < 7) p.px(x, y, "#4B9CD3");
        if (Math.abs(x - c) + Math.abs(y - c) < 3) p.px(x, y, "#a8d1ed");
      }
      // mortar frame
      for (let x = 0; x < TILE; x++) { p.px(x, 0, "#1d3a66"); p.px(x, TILE - 1, "#1d3a66"); }
      for (let y = 0; y < TILE; y++) { p.px(0, y, "#1d3a66"); p.px(TILE - 1, y, "#1d3a66"); }
      break;
    }
    case "marble": {
      // light limestone plaza floor
      p.fill("#CFC9BC");
      p.scatter(["#DDD8CC", "#BEB7A8", "#C7C1B3"], 0.45);
      // faint veins
      let vx = 8;
      for (let y = 0; y < TILE; y++) { p.px(vx, y, "#B2AB9B"); if (p.rand() < 0.5) vx += p.rand() < 0.5 ? 1 : -1; vx = Math.max(1, Math.min(TILE - 2, vx)); }
      break;
    }
    case "navy_polished": {
      p.fill("#13294B");
      p.scatter(["#102139", "#1d3a66", "#13294B"], 0.4);
      // glossy diagonal sheen
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if ((x + y) % 9 === 0) p.px(x, y, "#27406B");
      break;
    }
    case "lantern": {
      p.fill("#3A2E18");
      // warm glowing core
      const c = TILE / 2;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        const d = Math.hypot(x - c, y - c);
        if (d < 11) p.px(x, y, "#C9B896");
        if (d < 7) p.px(x, y, "#F1E4A6");
        if (d < 3) p.px(x, y, "#FFF7D6");
      }
      // frame
      for (let x = 0; x < TILE; x++) { p.px(x, 0, "#241B0E"); p.px(x, TILE - 1, "#241B0E"); }
      for (let y = 0; y < TILE; y++) { p.px(0, y, "#241B0E"); p.px(TILE - 1, y, "#241B0E"); }
      break;
    }
    case "gold_block": {
      p.fill("#C9B896");
      p.scatter(["#D8C9A6", "#B5A37E", "#E2D6B4"], 0.45);
      for (let n = 0; n < 6; n++) { const x = (p.rand() * TILE) | 0, y = (p.rand() * TILE) | 0; p.px(x, y, "#FFF7D6"); }
      break;
    }
    case "sandstone": {
      p.fill("#D9C08A");
      p.scatter(["#CBB078", "#E4CE9C", "#C2A66E"], 0.4);
      for (let y = 0; y < TILE; y += 6) for (let x = 0; x < TILE; x++) p.px(x, y, "#B89A60"); // strata
      break;
    }
    case "snow": {
      p.fill("#EEF4F7");
      p.scatter(["#FFFFFF", "#DCE9F0", "#E6F0F5"], 0.4);
      for (let n = 0; n < 8; n++) p.px((p.rand() * TILE) | 0, (p.rand() * TILE) | 0, "#FFFFFF");
      break;
    }
    case "snow_side": {
      // snowy cap melting into rock/dirt
      p.fill("#6E6E7A");
      p.scatter(["#5C5C68", "#7E7E8A"], 0.5);
      for (let x = 0; x < TILE; x++) {
        const h = 9 + ((p.rand() * 5) | 0);
        for (let y = 0; y < h; y++) p.px(x, y, y < h - 2 ? "#EEF4F7" : "#D2DEE6");
      }
      break;
    }
    case "pine_leaves": {
      p.fill("#2C5E3A");
      p.scatter(["#214B2D", "#3A7048", "#1C4226"], 0.7);
      for (let n = 0; n < 10; n++) { const x = (p.rand() * TILE) | 0, y = (p.rand() * TILE) | 0; p.px(x, y, "#173820"); p.px(x + 1, y, "#173820"); }
      break;
    }
    case "cactus": {
      p.fill("#4E8A3C");
      p.scatter(["#447E34", "#5C9A46", "#3C6E2E"], 0.4);
      for (let y = 0; y < TILE; y++) { p.px(2, y, "#356828"); p.px(TILE - 3, y, "#5FA84C"); } // edge shading
      for (let y = 2; y < TILE; y += 5) for (let x = 6; x < TILE; x += 8) p.px(x, y, "#E6E8C0"); // spines
      break;
    }
    default: {
      p.fill("#FF00FF"); // missing-texture magenta
    }
  }
}

// ── SVG → texture (for monument emblems) ────────────────────────────
// Rasterises a project's SVG mark onto a transparent canvas texture.
export function svgToTexture(svg, size = 256) {
  return new Promise((resolve) => {
    // inject explicit width/height so it rasterises crisply at `size`
    const sized = svg.replace(/<svg /, `<svg width="${size}" height="${size}" `);
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sized);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// ── Text → texture (for nameplate signs) ────────────────────────────
export function textTexture(text, opts = {}) {
  const {
    width = 512, height = 128, bg = "rgba(12,21,36,0.92)",
    fg = "#e8eef6", accent = "#7BB8E0", font = "600 44px Inter, system-ui, sans-serif",
    sub = null, subFont = "500 22px 'JetBrains Mono', monospace", subFg = "rgba(232,238,246,0.6)",
  } = opts;
  const c = document.createElement("canvas");
  c.width = width; c.height = height;
  const ctx = c.getContext("2d");

  // panel
  roundRect(ctx, 4, 4, width - 8, height - 8, 18);
  ctx.fillStyle = bg; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = accent; ctx.stroke();
  // accent diamonds
  ctx.fillStyle = accent;
  diamond(ctx, 30, height / 2, 7);
  diamond(ctx, width - 30, height / 2, 7);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = fg;
  ctx.font = font;
  // shrink-to-fit
  let f = parseInt(font, 10) || 44;
  while (ctx.measureText(text).width > width - 90 && f > 18) {
    f -= 2; ctx.font = font.replace(/\d+px/, f + "px");
  }
  ctx.fillText(text, width / 2, sub ? height / 2 - 16 : height / 2);
  if (sub) {
    ctx.fillStyle = subFg; ctx.font = subFont;
    ctx.fillText(sub, width / 2, height / 2 + 28);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function diamond(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s, cy);
  ctx.closePath(); ctx.fill();
}
