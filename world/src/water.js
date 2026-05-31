// ── Water ───────────────────────────────────────────────────────────
// Custom ShaderMaterial for the water surface: layered sine waves with
// analytic normals, fresnel sky-reflection, sun specular glints, and
// scene-fog integration so distant water melts into the horizon.
import * as THREE from "three";

export function createWaterMaterial({ sunDir, fogColor, fogNear, fogFar }) {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      u_time:    { value: 0 },
      u_sun:     { value: sunDir.clone() },
      u_deep:    { value: new THREE.Color(0x16466f) },
      u_shallow: { value: new THREE.Color(0x3f86b8) },
      u_sky:     { value: new THREE.Color(0xbfe2f5) },
    },
  ]);
  uniforms.fogColor.value = new THREE.Color(fogColor);
  uniforms.fogNear.value = fogNear;
  uniforms.fogFar.value = fogFar;

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    fog: true,
    side: THREE.DoubleSide,
    vertexShader: `
      #include <fog_pars_vertex>
      uniform float u_time;
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        vec3 transformed = position;
        vec2 p = position.xz;
        float t = u_time;
        float h = sin(p.x * 0.18 + t * 1.1) * 0.12
                + sin(p.y * 0.22 - t * 0.9) * 0.10
                + sin((p.x + p.y) * 0.13 + t * 1.4) * 0.08;
        transformed.y += h;
        float dhdx = 0.18 * cos(p.x * 0.18 + t * 1.1) * 0.12 + 0.13 * cos((p.x + p.y) * 0.13 + t * 1.4) * 0.08;
        float dhdz = -0.22 * cos(p.y * 0.22 - t * 0.9) * 0.10 + 0.13 * cos((p.x + p.y) * 0.13 + t * 1.4) * 0.08;
        vNormal = normalize(vec3(-dhdx, 1.0, -dhdz));
        vec4 worldPos = modelMatrix * vec4(transformed, 1.0);
        vWorld = worldPos.xyz;
        vec4 mvPosition = viewMatrix * worldPos;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      uniform vec3 u_sun, u_deep, u_shallow, u_sky;
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(V, N), 0.0), 3.0);
        vec3 col = mix(u_deep, u_shallow, 0.35);
        col = mix(col, u_sky, fres);
        vec3 L = normalize(u_sun);
        vec3 R = reflect(-L, N);
        float spec = pow(max(dot(R, V), 0.0), 140.0);
        col += vec3(1.0, 0.96, 0.85) * spec * 1.8;
        col += vec3(0.05) * pow(max(dot(R, V), 0.0), 8.0);
        float alpha = mix(0.74, 0.97, fres);
        gl_FragColor = vec4(col, alpha);
        #include <fog_fragment>
      }`,
  });

  return material;
}
