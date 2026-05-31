# TSD · Overworld (`/world`)

A 3D, playable version of the TSD catalogue: a **Minecraft-style voxel island**
(blocky geometry, real gravity / jumping / collision) surfaced with
**Terraria-style hand-painted pixel textures**. You explore as a third-person
TSD-blue character; each of the 13 catalogue projects is a **monument** you walk
up to and click (or press **E**) to launch.

This is a separate, self-contained build. The classic catalogue at `/`
(`index.html`, `app.js`, `styles.css`) is left exactly as it was.

## Play

Open `/world` (locally: serve the repo root and visit `/world/index.html`).

**Desktop** — click to capture the mouse, then:
- **WASD / arrows** — move · **Mouse** — look
- **Shift** — sprint · **Space** — jump (press again mid-air to **double-jump**)
- **E** or **left-click** — visit the project you're standing at
- **R** or **right-click** — open that project's GitHub repo
- **Esc** — release the mouse

**Mobile** — left stick to move, drag to look, **RUN** / **JUMP** buttons, and a
**Visit** button on the prompt card.

Find all **10 hidden TSD gems** scattered through the wilderness for a reward.

## How it's built

No build step — vanilla ES modules + a vendored copy of [three.js](https://threejs.org) r160.

| File | Role |
| --- | --- |
| `index.html` / `world.css` | shell + HUD overlay (TSD palette) |
| `main.js` | scene, sky/clouds/lighting, build sequence, interaction + render loop |
| `src/catalogue.js` | the 13 projects + emblem SVGs (mirrors `../app.js`) |
| `src/textures.js` | procedural Terraria-style texture atlas + SVG/text → texture |
| `src/world.js` | voxel terrain generation + face-culled, ambient-occluded meshing |
| `src/player.js` | character model, animation, physics, third-person camera |
| `src/input.js` | keyboard + pointer-lock mouse + touch joystick/buttons |
| `src/statues.js` | per-project monuments, signs, glow, section banners, central beacon |
| `src/collectibles.js` | hidden gems |
| `src/hud.js` | loading, start card, proximity prompt, gem tally, toasts |

To update projects, edit `src/catalogue.js` (keep it in sync with `../app.js`).
A debug handle is exposed as `window.OVERWORLD` in the browser console.
