// ── Input ───────────────────────────────────────────────────────────
// Keyboard + pointer-lock mouse for desktop; on-screen joystick + buttons
// for touch. Exposes a camera-agnostic move vector and edge-triggered
// jump / interact / repo events the player + main loop consume each frame.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = Object.create(null);
    this.move = { x: 0, z: 0 };       // -1..1, x=right z=forward (camera converts)
    this.lookDX = 0;
    this.lookDY = 0;
    this.locked = false;
    this.sprint = false;
    this._jump = false;
    this._jumpHeldTouch = false;
    this._interact = false;
    this._repo = false;
    this.touch = { active: false, joy: { x: 0, y: 0 } };
    this.isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

    this._bindKeyboard();
    this._bindMouse();
    if (this.isTouch) this._buildTouchUI();
  }

  // ── Keyboard ──────────────────────────────────────────────────────
  _bindKeyboard() {
    addEventListener("keydown", (e) => {
      const c = e.code;
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(c)) e.preventDefault();
      if (!this.keys[c]) {
        if (c === "Space") this._jump = true;
        if (c === "KeyE" || c === "Enter") this._interact = true;
        if (c === "KeyR") this._repo = true;
      }
      this.keys[c] = true;
      this.sprint = this.keys["ShiftLeft"] || this.keys["ShiftRight"];
    });
    addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
      this.sprint = this.keys["ShiftLeft"] || this.keys["ShiftRight"];
    });
    addEventListener("blur", () => { this.keys = Object.create(null); this.sprint = false; });
  }

  // ── Mouse + pointer lock ──────────────────────────────────────────
  _bindMouse() {
    this.canvas.addEventListener("click", () => {
      if (!this.locked && !this.isTouch) this.canvas.requestPointerLock?.();
    });
    document.addEventListener("pointerlockchange", () => {
      this.locked = document.pointerLockElement === this.canvas;
      document.body.classList.toggle("locked", this.locked);
    });
    document.addEventListener("mousemove", (e) => {
      if (this.locked) { this.lookDX += e.movementX; this.lookDY += e.movementY; }
    });
    this.canvas.addEventListener("mousedown", (e) => {
      if (!this.locked) return;
      if (e.button === 0) this._interact = true;     // left = open deployment
      if (e.button === 2) this._repo = true;          // right = open repo
    });
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // ── Touch UI ──────────────────────────────────────────────────────
  _buildTouchUI() {
    const wrap = document.createElement("div");
    wrap.className = "touch-ui";
    wrap.innerHTML = `
      <div class="joy" id="joy"><div class="joy-base"></div><div class="joy-thumb" id="joyThumb"></div></div>
      <div class="touch-btns">
        <button class="tbtn" id="btnSprint" aria-label="Sprint">RUN</button>
        <button class="tbtn tbtn-jump" id="btnJump" aria-label="Jump">JUMP</button>
      </div>`;
    document.body.appendChild(wrap);

    // Look: drag anywhere on the right 60% of the screen that isn't a control.
    let lookId = null, lastX = 0, lastY = 0;
    const isControl = (t) => t.closest(".joy, .touch-btns, .hud-interact, .hud-link, .tab");
    addEventListener("touchstart", (e) => {
      for (const t of e.changedTouches) {
        if (lookId === null && t.clientX > innerWidth * 0.4 && !isControl(t.target)) {
          lookId = t.identifier; lastX = t.clientX; lastY = t.clientY;
        }
      }
    }, { passive: true });
    addEventListener("touchmove", (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === lookId) {
          this.lookDX += (t.clientX - lastX) * 1.4;
          this.lookDY += (t.clientY - lastY) * 1.4;
          lastX = t.clientX; lastY = t.clientY;
        }
      }
    }, { passive: true });
    const endLook = (e) => { for (const t of e.changedTouches) if (t.identifier === lookId) lookId = null; };
    addEventListener("touchend", endLook);
    addEventListener("touchcancel", endLook);

    // Joystick
    const joy = wrap.querySelector("#joy"), thumb = wrap.querySelector("#joyThumb");
    let joyId = null, cx = 0, cy = 0;
    const R = 46;
    const startJoy = (t) => {
      const r = joy.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      joyId = t.identifier; this.touch.active = true; moveJoy(t);
    };
    const moveJoy = (t) => {
      let dx = t.clientX - cx, dy = t.clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > R) { dx = dx / len * R; dy = dy / len * R; }
      thumb.style.transform = `translate(${dx}px, ${dy}px)`;
      this.touch.joy.x = dx / R; this.touch.joy.y = dy / R;
    };
    joy.addEventListener("touchstart", (e) => { e.preventDefault(); startJoy(e.changedTouches[0]); }, { passive: false });
    joy.addEventListener("touchmove", (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) if (t.identifier === joyId) moveJoy(t);
    }, { passive: false });
    const endJoy = (e) => {
      for (const t of e.changedTouches) if (t.identifier === joyId) {
        joyId = null; this.touch.active = false; this.touch.joy.x = 0; this.touch.joy.y = 0;
        thumb.style.transform = "translate(0,0)";
      }
    };
    joy.addEventListener("touchend", endJoy);
    joy.addEventListener("touchcancel", endJoy);

    // Buttons
    const jump = wrap.querySelector("#btnJump");
    jump.addEventListener("touchstart", (e) => { e.preventDefault(); this._jump = true; this._jumpHeldTouch = true; }, { passive: false });
    const releaseJump = (e) => { e.preventDefault(); this._jumpHeldTouch = false; };
    jump.addEventListener("touchend", releaseJump);
    jump.addEventListener("touchcancel", releaseJump);
    const sprintBtn = wrap.querySelector("#btnSprint");
    sprintBtn.addEventListener("touchstart", (e) => {
      e.preventDefault(); this.sprint = !this.sprint; sprintBtn.classList.toggle("on", this.sprint);
    }, { passive: false });

    this.locked = true; // touch is always "in control"
  }

  // Allow HUD's on-screen Visit button to fire interaction on touch.
  triggerInteract() { this._interact = true; }

  // ── Per-frame reads ───────────────────────────────────────────────
  update() {
    let x = 0, z = 0;
    if (this.keys["KeyW"] || this.keys["ArrowUp"]) z += 1;
    if (this.keys["KeyS"] || this.keys["ArrowDown"]) z -= 1;
    if (this.keys["KeyD"] || this.keys["ArrowRight"]) x += 1;
    if (this.keys["KeyA"] || this.keys["ArrowLeft"]) x -= 1;
    if (this.touch.active) { x += this.touch.joy.x; z += -this.touch.joy.y; }
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    this.move.x = x; this.move.z = z;
  }

  consumeLook() { const d = { dx: this.lookDX, dy: this.lookDY }; this.lookDX = 0; this.lookDY = 0; return d; }
  consumeJump() { const j = this._jump; this._jump = false; return j; }
  get jumpHeld() { return !!this.keys["Space"] || this._jumpHeldTouch; }
  consumeInteract() { const i = this._interact; this._interact = false; return i; }
  consumeRepo() { const r = this._repo; this._repo = false; return r; }
}
