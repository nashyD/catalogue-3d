// ── Sky ─────────────────────────────────────────────────────────────
// Gradient sky dome with a sun-glow term, a bright sun disc + halo (the
// bloom pass makes it shine), and two drifting layers of soft clouds.
import * as THREE from "three";

function radial(inner, outer, size = 128) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function cloudTexture() {
  const c = document.createElement("canvas"); c.width = 160; c.height = 80;
  const ctx = c.getContext("2d");
  ctx.filter = "blur(2px)";
  const puff = (x, y, r, a) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  [[52,48,22,.95],[80,40,28,.98],[108,50,20,.95],[68,54,24,.9],[94,52,18,.92],[40,52,14,.8],[120,46,14,.82]].forEach(p => puff(...p));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSky(scene, sunDir) {
  const group = new THREE.Group();

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(450, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        zenith: { value: new THREE.Color(0x2f7fc8) },
        mid:    { value: new THREE.Color(0x73b3e6) },
        horizon:{ value: new THREE.Color(0xe6f3fb) },
        sunDir: { value: sunDir.clone() },
        sunCol: { value: new THREE.Color(0xfff3d0) },
      },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP; uniform vec3 zenith, mid, horizon, sunDir, sunCol;
        void main(){
          vec3 dir = normalize(vP);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(horizon, mid, pow(h, 0.5));
          col = mix(col, zenith, pow(h, 1.6));
          float s = max(dot(dir, normalize(sunDir)), 0.0);
          col += sunCol * (pow(s, 8.0) * 0.35 + pow(s, 220.0) * 0.7);   // soft glow + tight disc
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  sky.frustumCulled = false;
  group.add(sky);

  // sun disc + halo
  const sunPos = sunDir.clone().multiplyScalar(360);
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial("#ffffff", "#ffe9a8"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  disc.scale.set(34, 34, 1); disc.position.copy(sunPos);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial("rgba(255,240,200,0.7)", "rgba(255,225,150,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.scale.set(120, 120, 1); halo.position.copy(sunPos);
  group.add(halo, disc);

  // clouds — two layers
  const tex = cloudTexture();
  const clouds = [];
  const mk = (count, y, scaleBase, opacity, spread) => {
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false, fog: false }));
      const sc = scaleBase + (i * 53 % 40);
      s.scale.set(sc, sc * 0.46, 1);
      s.position.set((i * 71 % spread) - spread / 2, y + (i * 29 % 22), (i * 117 % spread) - spread / 2);
      s.userData.speed = 0.5 + (i % 5) * 0.3;
      clouds.push(s); group.add(s);
    }
  };
  mk(18, 78, 30, 0.9, 360);
  mk(12, 120, 50, 0.6, 460);

  scene.add(group);

  return {
    group,
    update(dt, camPos) {
      group.position.set(camPos.x, 0, camPos.z);     // sky + sun follow the camera (infinite)
      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 240) c.position.x -= 480;
      }
    },
  };
}
