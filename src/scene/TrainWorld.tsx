'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createAtmosphereState,
  createCameraPose,
  createTrackCurve,
  getActiveStopIndex,
  sampleAtmosphere,
  sampleCameraRig,
  scrollToSplineU,
  smoothstep,
} from './journeyMath';
import { createSkyMaterial, createWaterMaterial } from './shaders';
import { createSceneTextures } from './textures';
import { buildTrain } from './buildTrain';
import { buildWorld } from './buildWorld';

export type WorldFrameEvent = {
  stopIndex: number;
  tone: 'day' | 'dusk' | 'night';
  inCarriage: boolean;
  progress: number;
};

type TrainWorldProps = {
  /** When true, smoothly glides the camera into Seat 4A inside the carriage at any stop. */
  forceInside: boolean;
  /** Fires only on discrete stop/tone/carriage transitions (never per frame). */
  onStateChange: (ev: WorldFrameEvent) => void;
  /** Optional ref updated smoothly with [0..1] scroll progress for razor-thin progress rail without React re-renders. */
  progressBarRef: React.RefObject<HTMLDivElement | null>;
};

/**
 * Generates a lightweight studio-sky PMREM environment cubemap once so PBR train paint,
 * clearcoat lacquer, chrome headlamps, glass panes, brass rails, and steel tracks catch
 * authentic luminous sky/horizon reflections (no external HDR download).
 */
function createSkyEnvTexture(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();

  const domeGeo = new THREE.SphereGeometry(50, 24, 16);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 zenith = vec3(0.24, 0.56, 0.92);
        vec3 horizon = vec3(0.98, 0.90, 0.78);
        vec3 ground = vec3(0.18, 0.28, 0.24);
        vec3 col = y >= 0.0
          ? mix(horizon, zenith, pow(y, 0.65))
          : mix(horizon * 0.65, ground, pow(-y, 0.55));
        float sun = pow(max(dot(normalize(vDir), normalize(vec3(0.6, 0.45, -0.65))), 0.0), 32.0);
        col += vec3(1.0, 0.92, 0.75) * sun * 2.2;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  const rt = pmrem.fromScene(envScene, 0.04);
  domeGeo.dispose();
  domeMat.dispose();
  pmrem.dispose();
  return rt.texture;
}

export function TrainWorld({ forceInside, onStateChange, progressBarRef }: TrainWorldProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  const forceInsideRef = useRef(forceInside);
  useEffect(() => {
    forceInsideRef.current = forceInside;
  }, [forceInside]);

  const onStateRef = useRef(onStateChange);
  useEffect(() => {
    onStateRef.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isTouch,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.25 : 1.75));
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const envTex = createSkyEnvTexture(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const fog = new THREE.FogExp2(0xcbe5f5, 0.0028);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.14,
      1150,
    );

    // ---- Procedural PBR Textures ----
    const textures = createSceneTextures();

    // ---- Sky Dome ----
    const skyMat = createSkyMaterial();
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 20), skyMat);
    scene.add(skyMesh);

    // ---- Ocean Surface ----
    const waterMat = createWaterMaterial();
    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500, 72, 72), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(40, -0.05, -310);
    scene.add(waterMesh);

    // ---- Moving Directional Sun/Moon Shadow Light + Hemisphere Fill ----
    const sunLight = new THREE.DirectionalLight(0xfff7e4, 2.2);
    sunLight.castShadow = true;
    const shadowSize = isTouch ? 1024 : 2048;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 220;
    const frust = 52;
    sunLight.shadow.camera.left = -frust;
    sunLight.shadow.camera.right = frust;
    sunLight.shadow.camera.top = frust;
    sunLight.shadow.camera.bottom = -frust;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.035;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const hemiLight = new THREE.HemisphereLight(0x8cc8f5, 0x4b7051, 0.75);
    scene.add(hemiLight);

    // ---- Track, World & Detailed 2-Car Train ----
    const curve = createTrackCurve();
    const world = buildWorld(curve, textures);
    scene.add(world.root);

    const train = buildTrain(textures);
    scene.add(train.leadCar, train.rearCar);

    // ---- Runtime loop state (zero React state per frame) ----
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const atmo = createAtmosphereState();
    const camPose = createCameraPose();

    const up = new THREE.Vector3(0, 1, 0);
    const leadPos = new THREE.Vector3();
    const leadTan = new THREE.Vector3();
    const leadRight = new THREE.Vector3();
    const leadUp = new THREE.Vector3();
    const rearPos = new THREE.Vector3();
    const rearTan = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const readScrollT = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, window.scrollY / max));
    };

    let smoothT = readScrollT();
    let interiorLerp = forceInsideRef.current ? 1 : 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetPx = 0;
    let targetPy = 0;
    let hidden = document.hidden;

    let lastStop = -1;
    let lastTone: 'day' | 'dusk' | 'night' | '' = '';
    let lastInCarriage: boolean | null = null;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetPy = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onVisibility = () => {
      hidden = document.hidden;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      const rm = reducedMotion.matches;
      elapsed += rm ? 0 : dt;

      const rawT = readScrollT();
      const damp = rm ? 1 : 1 - Math.exp(-dt * 8.5);
      smoothT += (rawT - smoothT) * damp;
      if (Math.abs(rawT - smoothT) < 0.00015) smoothT = rawT;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${smoothT.toFixed(4)})`;
      }

      const goalInterior = forceInsideRef.current ? 1 : 0;
      interiorLerp += (goalInterior - interiorLerp) * (rm ? 1 : 1 - Math.exp(-dt * 5.2));

      const pDamp = rm ? 1 : 1 - Math.exp(-dt * 4.5);
      pointerX += ((rm ? 0 : targetPx) - pointerX) * pDamp;
      pointerY += ((rm ? 0 : targetPy) - pointerY) * pDamp;

      // 1. Position Articulated 2-Car Train along spline
      const uLead = scrollToSplineU(smoothT);
      const uRear = Math.max(0.005, uLead - 0.0232);

      curve.getPointAt(uLead, leadPos);
      curve.getTangentAt(uLead, leadTan).normalize();
      leadRight.crossVectors(leadTan, up).normalize();
      leadUp.crossVectors(leadRight, leadTan).normalize();

      const movingFactor = 1 - smoothstep(0.95, 1.0, smoothT);
      const swayRoll = rm ? 0 : Math.sin(elapsed * 2.6) * 0.012 * movingFactor;
      const bobY = rm ? 0 : Math.sin(elapsed * 5.2) * 0.018 * movingFactor;

      train.leadCar.position.set(leadPos.x, leadPos.y + bobY, leadPos.z);
      lookTarget.copy(leadPos).add(leadTan);
      train.leadCar.lookAt(lookTarget);
      train.leadCar.rotateZ(swayRoll);

      curve.getPointAt(uRear, rearPos);
      curve.getTangentAt(uRear, rearTan).normalize();
      train.rearCar.position.set(rearPos.x, rearPos.y + bobY * 0.85, rearPos.z);
      lookTarget.copy(rearPos).add(rearTan);
      train.rearCar.lookAt(lookTarget);
      train.rearCar.rotateZ(-swayRoll * 0.7);

      // Swaying commuter hand straps
      for (let i = 0; i < train.straps.length; i++) {
        train.straps[i]!.rotation.z = rm ? 0 : Math.sin(elapsed * 2.4 + i * 0.65) * 0.085 * movingFactor;
        train.straps[i]!.rotation.x = rm ? 0 : Math.cos(elapsed * 1.8 + i * 0.5) * 0.045 * movingFactor;
      }

      // 2. Atmosphere, IBL intensity & Moving Directional Shadows
      sampleAtmosphere(smoothT, atmo);
      fog.color.copy(atmo.fogColor);
      fog.density = atmo.fogDensity * 0.86;
      scene.environmentIntensity = THREE.MathUtils.lerp(0.85, 0.22, THREE.MathUtils.clamp(atmo.lampIntensity / 2.0, 0, 1));

      sunLight.target.position.copy(leadPos);
      sunLight.position.copy(leadPos).addScaledVector(atmo.sunDir, 95);
      sunLight.color.copy(atmo.sunColor);
      sunLight.intensity = atmo.sunIntensity;

      hemiLight.color.copy(atmo.hemiSky);
      hemiLight.groundColor.copy(atmo.hemiGround);
      hemiLight.intensity = atmo.ambientIntensity;

      const tunnelFactor =
        smoothstep(0.595, 0.612, uLead) * (1 - smoothstep(0.645, 0.662, uLead));
      train.updateLights(atmo.lampIntensity, tunnelFactor);

      // Sky Dome & Shimmering Ocean uniforms
      skyMesh.position.copy(camera.position);
      skyMat.uniforms.uSkyTop!.value.copy(atmo.skyTop);
      skyMat.uniforms.uSkyMid!.value.copy(atmo.skyMid);
      skyMat.uniforms.uSkyHorizon!.value.copy(atmo.skyHorizon);
      skyMat.uniforms.uSunDir!.value.copy(atmo.sunDir);
      skyMat.uniforms.uSunColor!.value.copy(atmo.sunColor);
      skyMat.uniforms.uStarOpacity!.value = atmo.starOpacity;
      skyMat.uniforms.uTime!.value = elapsed;

      waterMat.uniforms.uTime!.value = elapsed;
      waterMat.uniforms.uDeep!.value.copy(atmo.waterDeep);
      waterMat.uniforms.uShallow!.value.copy(atmo.waterShallow);
      waterMat.uniforms.uSpec!.value.copy(atmo.waterSpec);
      waterMat.uniforms.uSkyHorizon!.value.copy(atmo.skyHorizon);
      waterMat.uniforms.uFogColor!.value.copy(atmo.fogColor);
      waterMat.uniforms.uFogDensity!.value = atmo.fogDensity * 0.86;
      waterMat.uniforms.uSunDir!.value.copy(atmo.sunDir);
      waterMat.uniforms.uSunIntensity!.value = atmo.sunIntensity;

      world.updateWorld(
        elapsed,
        atmo.cloudLight,
        atmo.cloudShadow,
        atmo.fogColor,
        atmo.fogDensity,
        atmo.lampIntensity,
      );

      // 3. Dynamic Multi-Angle Camera Rig
      const isPortrait = window.innerHeight > window.innerWidth;
      sampleCameraRig(
        smoothT,
        leadPos,
        leadTan,
        leadRight,
        leadUp,
        pointerX,
        pointerY,
        isPortrait,
        interiorLerp,
        camPose,
      );
      camera.position.copy(camPose.position);
      camera.lookAt(camPose.lookAt);
      if (Math.abs(camera.fov - camPose.fov) > 0.05) {
        camera.fov = camPose.fov;
        camera.updateProjectionMatrix();
      }

      renderer.render(scene, camera);

      // 4. Discrete React notification
      const stopIndex = getActiveStopIndex(smoothT);
      const inCarriage = camPose.interiorBlend > 0.55;
      if (stopIndex !== lastStop || atmo.tone !== lastTone || inCarriage !== lastInCarriage) {
        lastStop = stopIndex;
        lastTone = atmo.tone;
        lastInCarriage = inCarriage;
        onStateRef.current({ stopIndex, tone: atmo.tone, inCarriage, progress: smoothT });
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      envTex.dispose();
      textures.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressBarRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#1e66b2] via-[#5aa3db] to-[#d4ecfa]"
    />
  );
}
