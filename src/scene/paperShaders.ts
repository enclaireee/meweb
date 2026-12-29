import * as THREE from 'three';

/**
 * Hand-painted watercolor-on-cotton sky backdrop dome:
 * Smooth warm atmospheric gradient with subtle archival paper tooth,
 * warm sunlit halo, crisp paper sun/moon disc, and tiny gold-leaf pinhole stars at night.
 */
export function createPaperSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSkyTop: { value: new THREE.Color(0x2d6da8) },
      uSkyMid: { value: new THREE.Color(0x7cb5dc) },
      uSkyHorizon: { value: new THREE.Color(0xf2ebd9) },
      uSunDir: { value: new THREE.Vector3(0.58, 0.54, -0.6).normalize() },
      uSunColor: { value: new THREE.Color(0xfff3d4) },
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

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        // Soft watercolor wash across the sky backdrop
        vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uSkyTop, smoothstep(0.22, 0.82, h));

        // Subtle tactile cotton-paper backdrop grain so the sky belongs to the diorama
        float grain = (hash2(floor(gl_FragCoord.xy * 0.5)) - 0.5) * 0.022;
        col += vec3(grain * 0.95, grain * 0.9, grain * 0.78);

        // Warm backlit sun/moon paper halo + crisp cutout solar disc
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float haloWide = pow(sunDot, 5.5) * 0.28;
        float haloTight = pow(sunDot, 36.0) * 0.36;
        float disc = smoothstep(0.9978, 0.9986, sunDot) * 1.1;
        float above = smoothstep(-0.06, 0.04, d.y);
        col += uSunColor * (haloWide + haloTight + disc) * above;

        // Delicate gold-leaf pinhole stars + luminous paper cutout crescent moon at dusk & night
        if (uStarOpacity > 0.01 && d.y > 0.03) {
          vec3 scaled = d * 185.0;
          vec3 cell = floor(scaled);
          vec3 local = fract(scaled) - 0.5;
          float rnd = hash3(cell);
          if (rnd > 0.990) {
            float star = smoothstep(0.22, 0.03, length(local));
            float twinkle = 0.72 + 0.28 * sin(uTime * 1.9 + rnd * 140.0);
            float elev = smoothstep(0.04, 0.26, d.y);
            vec3 goldStar = mix(vec3(1.0, 0.92, 0.72), vec3(0.96, 0.98, 1.0), fract(rnd * 23.0));
            col += goldStar * star * twinkle * elev * uStarOpacity * 1.65;
          }

          // Hand-cut glowing ivory paper crescent moon shining in the upper-left starry sky over Stops 4–6
          vec3 moonDir = normalize(vec3(-0.83, 0.23, 0.50));
          vec3 cutDir = normalize(moonDir + vec3(0.015, 0.016, 0.022));
          float moonOuter = smoothstep(0.9977, 0.9983, dot(d, moonDir));
          float moonInner = smoothstep(0.9979, 0.9984, dot(d, cutDir));
          float crescent = clamp(moonOuter - moonInner * 0.97, 0.0, 1.0);
          float moonGlow = pow(max(dot(d, moonDir), 0.0), 34.0) * 0.42;
          col += vec3(1.0, 0.94, 0.78) * (crescent * 1.45 + moonGlow) * uStarOpacity;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Pleated Origami / Scalloped Paper-Craft Ocean Shader:
 * Gentle rhythmic folded-paper wave pleats with crisp sunlit ridge highlights,
 * tactile matte paper grain, Fresnel sunset mirror reflection, and scalloped cut-paper shore foam.
 */
export function createPaperOceanMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x1f6b8e) },
      uShallow: { value: new THREE.Color(0x4ba5b2) },
      uSpec: { value: new THREE.Color(0xfff1cc) },
      uSkyHorizon: { value: new THREE.Color(0xf2ebd9) },
      uFogColor: { value: new THREE.Color(0xe9e4d5) },
      uFogDensity: { value: 0.0025 },
      uSunDir: { value: new THREE.Vector3(0.58, 0.54, -0.6).normalize() },
      uSunIntensity: { value: 1.9 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vRidge;

      // Smooth triangle-pleat wave (gives authentic Japanese folded-paper sea strips!)
      float pleat(float x) {
        float f = fract(x);
        return 1.0 - abs(f * 2.0 - 1.0);
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float p1 = pleat(wp.x * 0.075 + sin(wp.z * 0.045) * 0.35 - uTime * 0.09);
        float p2 = pleat(wp.z * 0.052 + cos(wp.x * 0.038) * 0.25 + uTime * 0.065);
        float crest = p1 * 0.62 + p2 * 0.38;
        wp.y += (crest - 0.5) * 0.34;
        vRidge = crest;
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
      varying float vRidge;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float pleatWave(vec2 p, float t) {
        float a = abs(fract(p.x * 0.12 + sin(p.y * 0.06) * 0.4 - t * 0.1) * 2.0 - 1.0);
        float b = abs(fract(p.y * 0.09 + cos(p.x * 0.05) * 0.3 + t * 0.075) * 2.0 - 1.0);
        return 1.0 - (a * 0.6 + b * 0.4);
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.22;
        float h0 = pleatWave(p, uTime);
        float hx = pleatWave(p + vec2(eps, 0.0), uTime);
        float hz = pleatWave(p + vec2(0.0, eps), uTime);

        // Crisp folded-paper facet normals softened slightly for museum studio sheen
        vec3 N = normalize(vec3((h0 - hx) * 1.15, 1.0, (h0 - hz) * 1.15));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        float ndl = max(dot(N, L), 0.0);
        float ndv = max(dot(N, V), 0.0);
        float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 3.6);

        // Depth strata banding (turquoise paper near shore -> rich indigo-teal offshore)
        float shallow = smoothstep(78.0, -15.0, vWorldPos.x);
        vec3 base = mix(uDeep, uShallow, clamp(shallow * 0.74, 0.0, 1.0));

        // Subtle stepped paper-fold tone variation + warm directional lighting
        float foldLight = 0.76 + 0.36 * ndl;
        vec3 col = base * foldLight;

        // Crisp pale paper-crease highlight along wave crests
        float creaseLine = smoothstep(0.76, 0.95, h0);
        col = mix(col, mix(uShallow, vec3(0.98, 0.96, 0.9), 0.55), creaseLine * 0.24);

        // Mirror sunset / sky Fresnel reflection
        col = mix(col, uSkyHorizon, clamp(fresnel * 0.68, 0.0, 0.78));

        // Satin paper specular glint along the sun path
        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        float sheen = pow(ndh, 28.0) * 0.28 + pow(ndh, 110.0) * 0.92;
        col += uSpec * sheen * clamp(uSunIntensity * 0.6, 0.2, 1.25);

        // Tactile matte paper tooth on the ocean sheet
        float grain = (hash2(floor(p * 3.5)) - 0.5) * 0.032;
        col += vec3(grain);

        // Distance atmospheric wash matching FogExp2
        float dist = length(cameraPosition - vWorldPos);
        float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
