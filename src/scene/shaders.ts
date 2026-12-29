import * as THREE from 'three';

/**
 * Custom GLSL atmospheric sky dome with realistic Rayleigh/Mie horizon scattering,
 * subtle high-altitude cirrus streaks, glowing solar/lunar disc, and crisp circular stars.
 */
export function createSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSkyTop: { value: new THREE.Color(0x1b62b0) },
      uSkyMid: { value: new THREE.Color(0x5da4de) },
      uSkyHorizon: { value: new THREE.Color(0xd7eefb) },
      uSunDir: { value: new THREE.Vector3(0.58, 0.56, -0.58).normalize() },
      uSunColor: { value: new THREE.Color(0xfff5de) },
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

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash2(i);
        float b = hash2(i + vec2(1.0, 0.0));
        float c = hash2(i + vec2(0.0, 1.0));
        float d = hash2(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise2(p);
          p = p * 2.03 + vec2(17.1, 9.2);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        // Smooth atmospheric Rayleigh gradient
        vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.24, h));
        col = mix(col, uSkyTop, smoothstep(0.18, 0.78, h));

        // Subtle high-altitude painterly cirrus wisps
        if (d.y > 0.03) {
          vec2 uv = d.xz / (d.y + 0.22);
          float wisp = fbm(uv * 1.45 + vec2(uTime * 0.008, -uTime * 0.005));
          float wispMask = smoothstep(0.54, 0.86, wisp) * smoothstep(0.03, 0.24, d.y) * smoothstep(0.88, 0.28, d.y);
          vec3 cirrusTint = mix(uSkyHorizon, uSunColor, 0.35);
          col = mix(col, cirrusTint, wispMask * (0.28 * (1.0 - uStarOpacity * 0.7)));
        }

        // Warm Mie scattering halo + crisp solar/lunar disc
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float mieWide = pow(sunDot, 5.0) * 0.26;
        float mieTight = pow(sunDot, 42.0) * 0.45;
        float disc = smoothstep(0.9988, 0.9995, sunDot) * 1.25;
        float aboveHorizon = smoothstep(-0.08, 0.04, d.y);
        col += uSunColor * (mieWide + mieTight + disc) * aboveHorizon;

        // Crisp circular pinpoint stars + faint Milky Way band at night
        if (uStarOpacity > 0.01 && d.y > 0.03) {
          vec3 scaled = d * 210.0;
          vec3 cell = floor(scaled);
          vec3 local = fract(scaled) - 0.5;
          float rnd = hash3(cell);
          if (rnd > 0.9915) {
            float star = smoothstep(0.22, 0.02, length(local));
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + rnd * 150.0);
            float elev = smoothstep(0.04, 0.28, d.y);
            vec3 starCol = mix(vec3(0.85, 0.92, 1.0), vec3(1.0, 0.92, 0.78), fract(rnd * 37.0));
            col += starCol * star * twinkle * elev * uStarOpacity * 1.45;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL realistic coastal ocean & mirror-sunset water shader:
 * Multi-octave scrolling fBm wave normals, deep-to-turquoise depth absorption,
 * subtle animated coastal surf foam, Fresnel sky reflection, and crisp solar sparkle ribbon.
 */
export function createWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x135a8c) },
      uShallow: { value: new THREE.Color(0x2fa0b0) },
      uSpec: { value: new THREE.Color(0xfff5d6) },
      uSkyHorizon: { value: new THREE.Color(0xd7eefb) },
      uFogColor: { value: new THREE.Color(0xcce6f6) },
      uFogDensity: { value: 0.0028 },
      uSunDir: { value: new THREE.Vector3(0.58, 0.56, -0.58).normalize() },
      uSunIntensity: { value: 2.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 0.075 + uTime * 1.05) * 0.09
              + cos(wp.z * 0.065 - uTime * 0.85) * 0.08
              + sin((wp.x + wp.z) * 0.14 + uTime * 1.55) * 0.035;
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

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float waveHeight(vec2 p, float t) {
        float h = 0.0;
        h += vnoise(p * 0.18 + vec2(t * 0.32, -t * 0.24)) * 0.52;
        h += vnoise(p * 0.44 + vec2(-t * 0.45, t * 0.38)) * 0.28;
        h += vnoise(p * 1.05 + vec2(t * 0.65, t * 0.52)) * 0.13;
        h += vnoise(p * 2.35 + vec2(-t * 0.85, -t * 0.62)) * 0.07;
        return h;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.28;
        float h0 = waveHeight(p, uTime);
        float hx = waveHeight(p + vec2(eps, 0.0), uTime);
        float hz = waveHeight(p + vec2(0.0, eps), uTime);
        vec3 N = normalize(vec3((h0 - hx) * 0.52, 1.0, (h0 - hz) * 0.52));

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // Fresnel sky & sunset mirror reflection
        float ndv = max(dot(N, V), 0.0);
        float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 4.2);

        // Turquoise coastal shallow absorption transitioning to deep sea
        float shallowMask = smoothstep(75.0, -18.0, vWorldPos.x);
        vec3 waterBody = mix(uDeep, uShallow, clamp(shallowMask * 0.68 + (h0 - 0.5) * 0.25, 0.0, 1.0));
        vec3 col = mix(waterBody, uSkyHorizon, clamp(fresnel * 0.86, 0.0, 0.9));

        // Realistic dual-lobe specular glitter across ripples
        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        float broad = pow(ndh, 34.0) * 0.32;
        float sharp = pow(ndh, 240.0) * 1.85;
        float glint = smoothstep(0.62, 0.86, h0) * pow(ndh, 48.0) * 0.9;
        col += uSpec * (broad + sharp + glint) * clamp(uSunIntensity * 0.68, 0.22, 1.45);

        // Soft animated coastal whitecap shimmer near landward shore
        float shoreLine = smoothstep(18.0, -2.0, vWorldPos.x) * smoothstep(-240.0, -40.0, vWorldPos.z);
        float foam = smoothstep(0.66, 0.82, h0 + 0.14 * sin(vWorldPos.x * 0.35 - uTime * 1.8));
        col = mix(col, mix(uSkyHorizon, vec3(1.0), 0.55), foam * shoreLine * 0.28);

        // Match scene exponential squared fog cleanly
        float dist = length(cameraPosition - vWorldPos);
        float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL volumetric-style painted cumulus cloud sprite material:
 * Smooth backlit sunlit tops + cool atmospheric undersides + horizon fog fade.
 */
export function createCloudMaterial(puffTex: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: puffTex },
      uLightCol: { value: new THREE.Color(0xfffdf8) },
      uShadowCol: { value: new THREE.Color(0x88b0d6) },
      uFogColor: { value: new THREE.Color(0xcce6f6) },
      uFogDensity: { value: 0.0022 },
      uOpacity: { value: 0.9 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        // Billboarding per instance in view space so cloud puffs stay silky smooth from every camera angle
        vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(vec3(instanceMatrix[0][0], instanceMatrix[0][1], instanceMatrix[0][2]));
        float sy = length(vec3(instanceMatrix[1][0], instanceMatrix[1][1], instanceMatrix[1][2]));
        mvCenter.xy += position.xy * vec2(sx, sy);
        vDist = length(mvCenter.xyz);
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uLightCol;
      uniform vec3 uShadowCol;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vDist;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.015) discard;
        // Top of puff catches direct sun/sunset light; underside catches cool sky shadow
        float lightMix = smoothstep(0.16, 0.84, vUv.y);
        vec3 col = mix(uShadowCol, uLightCol, lightMix);
        float fogF = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogF * 0.72, 0.0, 0.85));
        gl_FragColor = vec4(col, tex.a * uOpacity * (1.0 - fogF * 0.35));
      }
    `,
  });
}
