import * as THREE from 'three';

/**
 * Custom GLSL atmospheric sky dome:
 * Smooth zenith -> mid -> horizon gradient, Mie sun glow & crisp solar disc,
 * and subtle twinkling night stars when uStarOpacity rises.
 */
export function createSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSkyTop: { value: new THREE.Color(0x1e66b2) },
      uSkyMid: { value: new THREE.Color(0x5aa3db) },
      uSkyHorizon: { value: new THREE.Color(0xd4ecfa) },
      uSunDir: { value: new THREE.Vector3(0.58, 0.62, -0.52).normalize() },
      uSunColor: { value: new THREE.Color(0xfff7e4) },
      uStarOpacity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSkyTop;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uStarOpacity;
      uniform float uTime;
      varying vec3 vDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        // Multi-band sky gradient
        vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uSkyTop, smoothstep(0.22, 0.85, h));

        // Warm horizon band glow near sun azimuth
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 10.0) * 0.38 + pow(sunDot, 64.0) * 0.45;
        float disc = smoothstep(0.9985, 0.9994, sunDot) * 1.1;
        float aboveHorizon = smoothstep(-0.08, 0.04, d.y);
        col += uSunColor * (halo + disc) * aboveHorizon;

        // Crisp circular pinpoint starfield at twilight/night
        if (uStarOpacity > 0.01 && d.y > 0.04) {
          vec3 scaled = d * 195.0;
          vec3 cell = floor(scaled);
          vec3 local = fract(scaled) - 0.5;
          float rnd = hash(cell);
          if (rnd > 0.992) {
            float dist = length(local);
            float star = smoothstep(0.24, 0.03, dist);
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.1 + rnd * 140.0);
            float elev = smoothstep(0.05, 0.28, d.y);
            col += vec3(0.98, 0.95, 0.88) * star * twinkle * elev * uStarOpacity * 1.4;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL stylized summer ocean & mirror-sunset water shader:
 * Soft animated ripples, Fresnel sky reflection, sparkling golden sun-path glints,
 * and distance fog seamlessly melting ocean into horizon.
 */
export function createWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x186a9e) },
      uShallow: { value: new THREE.Color(0x39a4b8) },
      uSpec: { value: new THREE.Color(0xfff7dc) },
      uSkyHorizon: { value: new THREE.Color(0xd4ecfa) },
      uFogColor: { value: new THREE.Color(0xcbe5f5) },
      uFogDensity: { value: 0.0032 },
      uSunDir: { value: new THREE.Vector3(0.58, 0.62, -0.52).normalize() },
      uSunIntensity: { value: 2.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        // Gentle long-wavelength ocean swell
        wp.y += sin(wp.x * 0.09 + uTime * 1.1) * 0.07 + cos(wp.z * 0.07 + uTime * 0.85) * 0.06;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSpec;
      uniform vec3 uSkyHorizon;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform vec3 uSunDir;
      uniform float uSunIntensity;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz;
        // Stylized analytical wave normal (fast, zero texture lookups)
        float w1 = sin(p.x * 0.38 + uTime * 1.5) * cos(p.y * 0.27 - uTime * 1.1);
        float w2 = sin(p.x * 0.85 - p.y * 0.62 + uTime * 2.1) * 0.5;
        float w3 = cos(p.x * 1.6 + p.y * 1.3 - uTime * 2.6) * 0.22;
        vec3 N = normalize(vec3((w1 + w2) * 0.065, 1.0, (w2 + w3) * 0.065));

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // Fresnel sky reflection (gives the Spirited Away mirror-water look at low camera angles!)
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
        float coastBand = smoothstep(55.0, -10.0, vWorldPos.x);
        vec3 base = mix(uDeep, uShallow, coastBand * 0.58 + 0.12 * w1);
        vec3 col = mix(base, uSkyHorizon, clamp(fresnel * 0.82, 0.0, 0.85));

        // Sparkling sun / moon reflection ribbon
        vec3 H = normalize(L + V);
        float specBroad = pow(max(dot(N, H), 0.0), 28.0) * 0.35;
        float specSharp = pow(max(dot(N, H), 0.0), 140.0) * 1.25;
        float sparkle = smoothstep(0.55, 0.92, w1 * 0.5 + w2 * 0.5 + 0.45) * specBroad;
        col += uSpec * (specSharp + sparkle) * clamp(uSunIntensity * 0.65, 0.25, 1.4);

        // Exponential squared distance fog matching Three.js FogExp2
        float dist = length(cameraPosition - vWorldPos);
        float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
