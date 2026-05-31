// ── HUD ─────────────────────────────────────────────────────────────
// Thin controller over the DOM overlay: loading progress, the start /
// pointer-lock card, the proximity "visit" prompt, gem tally and toasts.
import { ICON_MARKS } from "./catalogue.js";

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const $ = (id) => document.getElementById(id);

export class Hud {
  constructor(isTouch) {
    this.isTouch = isTouch;
    this.loading = $("loading");
    this.loadText = $("loadText");
    this.loadFill = $("loadFill");
    this.lock = $("lock");
    this.playBtn = $("playBtn");
    this.prompt = $("prompt");
    this.promptName = $("promptName");
    this.promptSub = $("promptSub");
    this.promptMark = $("promptMark");
    this.promptRepo = $("promptRepo");
    this.visitBtn = $("visitBtn");
    this.crosshair = $("crosshair");
    this.controls = $("controls");
    this.toastEl = $("toast");
    this.gemCounter = $("gemCounter");
    this.gemCount = $("gemCount");
    this.gemTotal = $("gemTotal");
    this._activeName = null;
    this._toastTimer = null;
  }

  // ── loading ──
  setProgress(p, text) { if (this.loadFill) this.loadFill.style.width = Math.round(p * 100) + "%"; if (text) this.loadText.textContent = text; }
  finishLoading() {
    this.setProgress(1);
    setTimeout(() => { this.loading.classList.add("done"); setTimeout(() => (this.loading.style.display = "none"), 650); }, 180);
  }

  // ── start / lock card ──
  onPlay(cb) {
    const fire = () => cb();
    this.playBtn.addEventListener("click", (e) => { e.stopPropagation(); fire(); });
    this.lock.addEventListener("click", fire);
  }
  showLock() { if (!this.isTouch) this.lock.hidden = false; }
  hideLock() { this.lock.hidden = true; }

  // ── interaction binding ──
  onVisit(cb) { this.visitBtn.addEventListener("click", (e) => { e.stopPropagation(); cb(); }); }

  // ── proximity prompt ──
  showPrompt(project) {
    if (this._activeName === project.name) return;
    this._activeName = project.name;
    this.promptName.textContent = project.name;
    this.promptSub.textContent = host(project.url);
    this.promptMark.innerHTML = ICON_MARKS[project.name] || "";
    this.promptRepo.hidden = !project.repo;
    this.visitBtn.hidden = !this.isTouch;
    this.prompt.hidden = false;
    this.crosshair.classList.add("near");
  }
  hidePrompt() {
    if (this.prompt.hidden) return;
    this._activeName = null;
    this.prompt.hidden = true;
    this.crosshair.classList.remove("near");
  }

  // ── gems ──
  setGemTotal(n) { this.gemTotal.textContent = n; }
  setGems(n) {
    this.gemCount.textContent = n;
    this.gemCounter.classList.remove("pulse");
    void this.gemCounter.offsetWidth;       // restart animation
    this.gemCounter.classList.add("pulse");
  }

  // ── toast ──
  toast(html, ms = 2600) {
    this.toastEl.innerHTML = html;
    this.toastEl.hidden = false;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => (this.toastEl.hidden = true), ms);
  }

  fadeControlsAfter(ms) { setTimeout(() => this.controls?.classList.add("fade"), ms); }
}
