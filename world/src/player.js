// ── Player ──────────────────────────────────────────────────────────
// Blocky Minecraft-proportioned avatar (Terraria-styled, TSD Carolina
// blue) with walk/idle/jump/swim animation, AABB voxel physics (gravity,
// jump, double-jump, sprint) + water physics (buoyancy, drag, swim/dive)
// and a third-person orbit-follow camera.
import * as THREE from "three";

const HALF = 0.3;
const HEIGHT = 1.8;
const WALK = 4.6;
const SPRINT = 7.4;
const ACCEL = 42;
const GRAVITY = 28;
const JUMP_V = 9.2;
const DJUMP_V = 8.4;
const SENS = 0.0024;

function pixelTexture(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

const SKIN = "#E7B58A", HAIR = "#5A3A1F", SHIRT = "#4B9CD3", SHIRT_DK = "#2c5f8a", PANTS = "#13294B", SHOE = "#10182b";

function faceTexture() {
  return pixelTexture(32, (ctx, s) => {
    const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    px(0, 0, s, s, SKIN);
    px(0, 0, s, 9, HAIR);
    px(0, 0, 4, 20, HAIR); px(s - 4, 0, 4, 20, HAIR);
    px(2, 8, s - 4, 2, "#6f4a28");
    for (const ex of [8, 19]) {
      px(ex - 1, 13, 7, 7, "#2a2330");
      px(ex, 14, 5, 5, "#ffffff");
      px(ex + 1, 15, 3, 3, "#2c5f8a");
      px(ex + 2, 16, 1, 1, "#0c1524");
      px(ex + 1, 15, 1, 1, "#a8d1ed");
    }
    px(7, 11, 6, 1, "#3a2a18"); px(19, 11, 6, 1, "#3a2a18");
    px(13, 24, 6, 1, "#9c6b50");
  });
}

function chestTexture() {
  return pixelTexture(32, (ctx, s) => {
    ctx.fillStyle = SHIRT; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = SHIRT_DK; ctx.fillRect(0, s - 6, s, 6);
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(0, 0, s, 3);
    const bars = ["#a8d1ed", "#7BB8E0", "#2c5f8a", "#13294B"];
    ctx.save();
    ctx.translate(8, 9);
    ctx.transform(1, 0, -0.28, 1, 0, 0);
    bars.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * 4, 0, 4, 14); });
    ctx.restore();
  });
}

function boxMat(color) { return new THREE.MeshLambertMaterial({ color }); }

export class Player {
  constructor(world) {
    this.world = world;
    this.velocity = new THREE.Vector3();
    this.onGround = false;
    this.inWater = false;
    this.enteredWater = false;
    this.jumps = 0;
    this.camYaw = Math.PI;
    this.camPitch = 0.32;
    this.camDist = 5.4;
    this.walkPhase = 0;
    this.facing = 0;
    this.lean = 0;
    this.steps = 0;
    this.object = this._buildAvatar();
    this.position = this.object.position;
  }

  _buildAvatar() {
    const g = new THREE.Group();
    const skinM = boxMat(SKIN), shirtM = boxMat(SHIRT), pantM = boxMat(PANTS), shoeM = boxMat(SHOE), hairM = boxMat(HAIR);

    const faceM = new THREE.MeshLambertMaterial({ map: faceTexture() });
    const headMats = [skinM, skinM, hairM, skinM, faceM, hairM];
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMats);
    head.position.set(0, 1.6, 0);
    this.head = head;

    const chestM = new THREE.MeshLambertMaterial({ map: chestTexture() });
    const torsoMats = [shirtM, shirtM, shirtM, shirtM, chestM, shirtM];
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.27), torsoMats);
    torso.position.set(0, 1.025, 0);

    const limb = (w, h, d, mats, joint) => {
      const pivot = new THREE.Group();
      pivot.position.set(joint[0], joint[1], joint[2]);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
      mesh.position.set(0, -h / 2, 0);
      pivot.add(mesh);
      return pivot;
    };
    const armMat = [shirtM, shirtM, shirtM, skinM, shirtM, shirtM];
    this.armL = limb(0.2, 0.66, 0.24, armMat, [-0.36, 1.33, 0]);
    this.armR = limb(0.2, 0.66, 0.24, armMat, [0.36, 1.33, 0]);
    const legMat = [pantM, pantM, pantM, shoeM, pantM, pantM];
    this.legL = limb(0.22, 0.7, 0.26, legMat, [-0.13, 0.7, 0]);
    this.legR = limb(0.22, 0.7, 0.26, legMat, [0.13, 0.7, 0]);

    g.add(head, torso, this.armL, this.armR, this.legL, this.legR);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  }

  spawn(x, y, z) { this.position.set(x, y, z); this.velocity.set(0, 0, 0); }

  _overlaps(p) {
    const x0 = Math.floor(p.x - HALF), x1 = Math.floor(p.x + HALF - 1e-4);
    const z0 = Math.floor(p.z - HALF), z1 = Math.floor(p.z + HALF - 1e-4);
    const y0 = Math.floor(p.y), y1 = Math.floor(p.y + HEIGHT - 1e-4);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++)
          if (this.world.isSolid(x, y, z)) return true;
    return false;
  }

  _moveAxis(axis, d) {
    const p = this.position;
    p[axis] += d;
    if (!this._overlaps(p)) return false;
    if (axis === "y") {
      if (d > 0) p.y = Math.floor(p.y + HEIGHT - 1e-4) - HEIGHT - 1e-3;
      else { p.y = Math.floor(p.y) + 1 + 1e-3; this.onGround = true; }
      this.velocity.y = 0;
    } else if (axis === "x") {
      if (d > 0) p.x = Math.floor(p.x + HALF - 1e-4) - HALF - 1e-3;
      else p.x = Math.floor(p.x - HALF) + 1 + HALF + 1e-3;
      this.velocity.x = 0;
    } else {
      if (d > 0) p.z = Math.floor(p.z + HALF - 1e-4) - HALF - 1e-3;
      else p.z = Math.floor(p.z - HALF) + 1 + HALF + 1e-3;
      this.velocity.z = 0;
    }
    return true;
  }

  _waterAt(yOff) {
    return this.world.isWater(Math.floor(this.position.x), Math.floor(this.position.y + yOff), Math.floor(this.position.z));
  }

  update(dt, input, camera) {
    dt = Math.min(dt, 0.05);

    const look = input.consumeLook();
    this.camYaw -= look.dx * SENS;
    this.camPitch -= look.dy * SENS;
    this.camPitch = Math.max(-1.15, Math.min(0.95, this.camPitch));

    const fwdX = -Math.sin(this.camYaw), fwdZ = -Math.cos(this.camYaw);
    const rgtX = -fwdZ, rgtZ = fwdX;

    // ── water state ──
    const wasInWater = this.inWater;
    const inWater = this._waterAt(0.55) || this._waterAt(0.05);
    this.inWater = inWater;
    if (inWater && !wasInWater && this.velocity.y < -2) this.enteredWater = true;
    this.deepWater = inWater && this._waterAt(1.3);

    const mv = input.move;
    let dx = fwdX * mv.z + rgtX * mv.x;
    let dz = fwdZ * mv.z + rgtZ * mv.x;
    const mlen = Math.hypot(dx, dz);
    if (mlen > 1e-4) { dx /= mlen; dz /= mlen; }
    const moving = mlen > 1e-3;
    let speed = input.sprint ? SPRINT : WALK;
    if (inWater) speed *= 0.62;
    const targetVX = dx * speed * mlen;
    const targetVZ = dz * speed * mlen;
    const accel = inWater ? ACCEL * 0.5 : ACCEL;
    this.velocity.x += (targetVX - this.velocity.x) * Math.min(1, accel * dt);
    this.velocity.z += (targetVZ - this.velocity.z) * Math.min(1, accel * dt);

    const jumpEdge = input.consumeJump();

    if (inWater) {
      // ── swim / buoyancy ──
      this.velocity.y -= GRAVITY * 0.16 * dt;
      this.velocity.y *= (1 - Math.min(1, 5 * dt));          // water drag
      const submerged = (this.position.y + 1.0) < this.world.waterY;
      if (submerged) this.velocity.y += 7.5 * dt;            // float toward surface
      if (input.jumpHeld) this.velocity.y += 17 * dt;        // swim up
      if (input.sprint)   this.velocity.y -= 15 * dt;        // dive
      if (jumpEdge && !submerged) this.velocity.y = Math.max(this.velocity.y, 6.5); // hop out at surface
      this.velocity.y = Math.max(-6, Math.min(6, this.velocity.y));
      this.jumps = 0;
    } else {
      if (jumpEdge) {
        if (this.onGround) { this.velocity.y = JUMP_V; this.jumps = 1; this.onGround = false; }
        else if (this.jumps < 2) { this.velocity.y = DJUMP_V; this.jumps = 2; this._djFx = 1; }
      }
      this.velocity.y -= GRAVITY * dt;
      this.velocity.y = Math.max(this.velocity.y, -38);
    }

    this.onGround = false;
    const disp = Math.hypot(this.velocity.x, this.velocity.y, this.velocity.z) * dt;
    const steps = Math.max(1, Math.ceil(disp / 0.35));
    const sdt = dt / steps;
    for (let s = 0; s < steps; s++) {
      this._moveAxis("x", this.velocity.x * sdt);
      this._moveAxis("z", this.velocity.z * sdt);
      this._moveAxis("y", this.velocity.y * sdt);
    }
    if (this.onGround && !inWater) this.jumps = 0;

    const S = this.world.SIZE;
    this.position.x = Math.max(1.4, Math.min(S - 1.4, this.position.x));
    this.position.z = Math.max(1.4, Math.min(S - 1.4, this.position.z));
    if (this.position.y < -10) this.spawn(this.world.cx + 0.5, this.world.columnTopY(this.world.cx, this.world.cz) + 0.5, this.world.cz + 6.5);

    if (this.onGround && moving) {
      this.steps += Math.hypot(this.velocity.x, this.velocity.z) * dt;
      if (this.steps > (input.sprint ? 1.7 : 2.1)) { this.steps = 0; this.stepped = true; }
    }

    if (moving) {
      const target = Math.atan2(dx, dz);
      this.facing = lerpAngle(this.facing, target, Math.min(1, 14 * dt));
    }
    this.object.rotation.y = this.facing;

    this._animate(dt, moving, input.sprint);
    this._updateCamera(camera);
  }

  _animate(dt, moving, sprint) {
    // forward lean while swimming
    const targetLean = (this.inWater && !this.onGround) ? 0.5 : 0;
    this.lean = lerp(this.lean, targetLean, Math.min(1, 8 * dt));
    this.object.rotation.x = this.lean;

    if (this.inWater && !this.onGround) {
      this.walkPhase += dt * 6;
      const c = Math.cos(this.walkPhase);
      this.armL.rotation.x = -1.1 + c * 0.9; this.armR.rotation.x = -1.1 + c * 0.9;
      this.armL.rotation.z = 0.4; this.armR.rotation.z = -0.4;
      this.legL.rotation.x = Math.sin(this.walkPhase) * 0.5; this.legR.rotation.x = -Math.sin(this.walkPhase) * 0.5;
      this.head.rotation.z = 0;
      this._djFx = 0;
      return;
    }
    // reset arm twist from swimming
    this.armL.rotation.z = lerp(this.armL.rotation.z, 0, 0.2);
    this.armR.rotation.z = lerp(this.armR.rotation.z, 0, 0.2);

    if (!this.onGround) {
      const reach = this._djFx ? -2.5 : -0.6;
      this.armL.rotation.x = lerp(this.armL.rotation.x, reach, 0.2);
      this.armR.rotation.x = lerp(this.armR.rotation.x, reach, 0.2);
      this.legL.rotation.x = lerp(this.legL.rotation.x, 0.5, 0.2);
      this.legR.rotation.x = lerp(this.legR.rotation.x, -0.3, 0.2);
      this._djFx = Math.max(0, (this._djFx || 0) - dt * 2);
    } else if (moving) {
      this.walkPhase += dt * (sprint ? 16 : 11);
      const amp = sprint ? 1.05 : 0.8;
      const s = Math.sin(this.walkPhase);
      this.legL.rotation.x = s * amp; this.legR.rotation.x = -s * amp;
      this.armL.rotation.x = -s * amp * 0.85; this.armR.rotation.x = s * amp * 0.85;
      this.head.rotation.z = Math.sin(this.walkPhase * 2) * 0.03;
    } else {
      this.walkPhase += dt * 2;
      const b = Math.sin(this.walkPhase) * 0.05;
      this.armL.rotation.x = lerp(this.armL.rotation.x, b, 0.1);
      this.armR.rotation.x = lerp(this.armR.rotation.x, -b, 0.1);
      this.legL.rotation.x = lerp(this.legL.rotation.x, 0, 0.1);
      this.legR.rotation.x = lerp(this.legR.rotation.x, 0, 0.1);
      this.head.rotation.z = lerp(this.head.rotation.z, 0, 0.1);
    }
  }

  _updateCamera(camera) {
    const tx = this.position.x, ty = this.position.y + 1.55, tz = this.position.z;
    const cp = Math.cos(this.camPitch);
    const dirX = Math.sin(this.camYaw) * cp, dirY = Math.sin(this.camPitch), dirZ = Math.cos(this.camYaw) * cp;
    let dist = this.camDist;
    for (let d = 0.4; d < this.camDist; d += 0.3) {
      const sx = tx + dirX * d, sy = ty + dirY * d, sz = tz + dirZ * d;
      if (this.world.isSolid(Math.floor(sx), Math.floor(sy), Math.floor(sz))) { dist = Math.max(1.4, d - 0.35); break; }
    }
    camera.position.set(tx + dirX * dist, ty + dirY * dist, tz + dirZ * dist);
    camera.lookAt(tx, ty, tz);
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
