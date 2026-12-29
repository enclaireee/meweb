'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { STOPS, type Lang, type ProjectGroup, type StopId } from '../content';
import {
  BOARD_CSS_DIMS,
  renderDiegeticBoard,
  type BoardDomKey,
  type DiegeticBoardsProps,
} from '../components/DiegeticBoards';
import {
  computeBoardAnchors,
  createAtmosphereState,
  createCameraPose,
  createTrackCurve,
  getActiveStopIndex,
  sampleAtmosphere,
  sampleCameraRig,
  scrollToSplineU,
  smoothstep,
} from './journeyMath';
import { createPaperTextures } from './paperTextures';
import { createPaperOceanMaterial, createPaperSkyMaterial } from './paperShaders';
import { createDiegeticPrints, type PlateKey } from './paperPrints';
import { buildPaperTrain } from './buildPaperTrain';
import { buildPaperWorld } from './buildPaperWorld';

export type WorldFrameEvent = {
  stopIndex: number;
  tone: 'day' | 'dusk' | 'night';
  inCarriage: boolean;
  progress: number;
};

type TrainWorldProps = DiegeticBoardsProps & {
  forceInside: boolean;
  onStateChange: (ev: WorldFrameEvent) => void;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
};

const CSS_SCALE = 150;

const ALL_BOARD_KEYS: BoardDomKey[] = [
  'departureSign',
  'aboutBoard',
  'carriagePlaque',
  'projectsBoard',
  'villageBoard',
  'timetableBoard',
  'terminalBoard',
  'nakazuri-0',
  'nakazuri-1',
  'nakazuri-2',
  'nakazuri-3',
];

const EXTERIOR_STOP_MAP: { key: PlateKey; stopId: StopId; stopIndex: number }[] = [
  { key: 'departureSign', stopId: 'departure', stopIndex: 0 },
  { key: 'aboutBoard', stopId: 'coast', stopIndex: 1 },
  { key: 'projectsBoard', stopId: 'sea-crossing', stopIndex: 3 },
  { key: 'villageBoard', stopId: 'cedar-town', stopIndex: 4 },
  { key: 'timetableBoard', stopId: 'overlook', stopIndex: 5 },
  { key: 'terminalBoard', stopId: 'terminal', stopIndex: 6 },
];

/**
 * Generates a warm soft-box diorama studio PMREM environment so matte 300gsm paper,
 * balsa wood, and brass rails receive natural tabletop fill without glossy plastic glare.
 */
function createDioramaStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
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
        vec3 zenith = vec3(0.45, 0.70, 0.90);
        vec3 horizon = vec3(0.98, 0.94, 0.86);
        vec3 ground = vec3(0.42, 0.46, 0.36);
        vec3 col = y >= 0.0
          ? mix(horizon, zenith, pow(y, 0.7))
          : mix(horizon * 0.75, ground, pow(-y, 0.55));
        float softBox = pow(max(dot(normalize(vDir), normalize(vec3(0.6, 0.55, -0.55))), 0.0), 10.0);
        col += vec3(1.0, 0.95, 0.85) * softBox * 0.85;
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

export function TrainWorld({
  lang,
  selectedRoleIdx,
  activeGroup,
  copiedEmail,
  forceInside,
  onJumpStop,
  onSelectRole,
  onSetGroup,
  onOpenProject,
  onCopyEmail,
  onStateChange,
  progressBarRef,
}: TrainWorldProps) {
  const webglHostRef = useRef<HTMLDivElement>(null);
  const cssHostRef = useRef<HTMLDivElement>(null);
  const [portalNodes, setPortalNodes] = useState<Record<BoardDomKey, HTMLDivElement> | null>(null);

  const stateRef = useRef<{
    lang: Lang;
    selectedRoleIdx: number;
    activeGroup: 'all' | ProjectGroup;
    copiedEmail: boolean;
    forceInside: boolean;
  }>({
    lang,
    selectedRoleIdx,
    activeGroup,
    copiedEmail,
    forceInside,
  });

  const dirtyRef = useRef<{ all: boolean; plates: Set<PlateKey | 'nakazuri'> }>({
    all: false,
    plates: new Set(),
  });

  useEffect(() => {
    const prev = stateRef.current;
    if (prev.lang !== lang) {
      dirtyRef.current.all = true;
    } else {
      if (prev.selectedRoleIdx !== selectedRoleIdx) {
        dirtyRef.current.plates.add('nakazuri');
        dirtyRef.current.plates.add('carriagePlaque');
      }
      if (prev.activeGroup !== activeGroup) {
        dirtyRef.current.plates.add('projectsBoard');
      }
      if (prev.copiedEmail !== copiedEmail) {
        dirtyRef.current.plates.add('terminalBoard');
      }
    }
    stateRef.current = { lang, selectedRoleIdx, activeGroup, copiedEmail, forceInside };
  }, [lang, selectedRoleIdx, activeGroup, copiedEmail, forceInside]);

  const onStateChangeRef = useRef(onStateChange);
  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    const container = webglHostRef.current;
    const cssContainer = cssHostRef.current;
    if (!container || !cssContainer) return;

    let renderer: THREE.WebGLRenderer;
    const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(1, container.clientHeight || window.innerHeight);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isTouch,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
      renderer.setSize(initW, initH);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    // ---- Synchronized Retina CSS3DRenderer for 100% vector-sharp diegetic typography inside 3D wooden frames ----
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(initW, initH);
    cssRenderer.domElement.style.position = 'absolute';
    cssRenderer.domElement.style.inset = '0';
    cssRenderer.domElement.style.pointerEvents = 'none';
    cssContainer.appendChild(cssRenderer.domElement);

    const scene = new THREE.Scene();
    const cssScene = new THREE.Scene();
    const envTex = createDioramaStudioEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.6;

    const fog = new THREE.FogExp2(0xeee7d8, 0.0021);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.12, 1150);
    const cssCamera = new THREE.PerspectiveCamera(
      42,
      initW / initH,
      0.12 * CSS_SCALE,
      1150 * CSS_SCALE,
    );

    // ---- Paper-Craft Textures & WebGL Transit Backing Prints ----
    const textures = createPaperTextures();
    const prints = createDiegeticPrints(renderer.capabilities.getMaxAnisotropy());
    const drawOpts = () => ({
      lang: stateRef.current.lang,
      selectedRoleIdx: stateRef.current.selectedRoleIdx,
      activeGroup: stateRef.current.activeGroup,
      copiedEmail: stateRef.current.copiedEmail,
      hoveredId: null,
    });
    prints.redrawAll(drawOpts());

    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) dirtyRef.current.all = true;
      });
    }

    // ---- Sky Dome & Pleated Paper Ocean ----
    const skyMat = createPaperSkyMaterial();
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 20), skyMat);
    scene.add(skyMesh);

    const waterMat = createPaperOceanMaterial();
    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500, 88, 88), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(40, -0.05, -310);
    scene.add(waterMesh);

    // ---- Warm Tabletop Diorama Directional Sun + Soft Hemisphere Fill ----
    const sunLight = new THREE.DirectionalLight(0xfff5dc, 2.4);
    sunLight.castShadow = true;
    const shadowSize = isTouch ? 1024 : 2048;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 220;
    const frust = 54;
    sunLight.shadow.camera.left = -frust;
    sunLight.shadow.camera.right = frust;
    sunLight.shadow.camera.top = frust;
    sunLight.shadow.camera.bottom = -frust;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.038;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const hemiLight = new THREE.HemisphereLight(0xa2d4f4, 0x677c58, 0.8);
    scene.add(hemiLight);

    // ---- Shared Spline, Board Anchors, Fancy Paper World & Detailed 2-Car Paper Train ----
    const curve = createTrackCurve();
    const anchors = computeBoardAnchors(curve);
    const world = buildPaperWorld(curve, anchors, textures, prints);
    scene.add(world.root);

    const train = buildPaperTrain(textures, prints);
    scene.add(train.leadCar, train.rearCar);

    // ---- Allocate 11 CSS3DObject Retina Board Mounts locked to their 3D WebGL board face meshes ----
    const mounts = {} as Record<BoardDomKey, HTMLDivElement>;
    const cssObjects = new Map<BoardDomKey, { obj: CSS3DObject; el: HTMLDivElement; worldW: number; worldH: number }>();

    for (const key of ALL_BOARD_KEYS) {
      const dims = BOARD_CSS_DIMS[key];
      const el = document.createElement('div');
      el.style.width = `${dims.w}px`;
      el.style.height = `${dims.h}px`;
      el.style.visibility = 'hidden';
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.style.backfaceVisibility = 'hidden';

      const obj = new CSS3DObject(el);
      cssScene.add(obj);

      let worldW = dims.w / CSS_SCALE;
      let worldH = dims.h / CSS_SCALE;
      if (key === 'carriagePlaque') {
        const p = (train.carriagePlaqueMesh.geometry as THREE.PlaneGeometry).parameters;
        worldW = p.width;
        worldH = p.height;
      } else if (key.startsWith('nakazuri-')) {
        worldW = 0.4;
        worldH = 0.54;
      } else {
        const mesh = world.boardMeshes.get(key);
        if (mesh) {
          const p = (mesh.geometry as THREE.PlaneGeometry).parameters;
          worldW = p.width;
          worldH = p.height;
        }
      }

      obj.scale.set((worldW * CSS_SCALE) / dims.w, (worldH * CSS_SCALE) / dims.h, 1);
      mounts[key] = el;
      cssObjects.set(key, { obj, el, worldW, worldH });
    }

    // ---- Runtime loop state ----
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
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpScale = new THREE.Vector3();

    const readScrollT = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, window.scrollY / max));
    };

    let smoothT = readScrollT();
    let interiorLerp = stateRef.current.forceInside ? 1 : 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetPx = 0;
    let targetPy = 0;
    let hidden = document.hidden;

    let lastStop = -1;
    let lastTone: 'day' | 'dusk' | 'night' | '' = '';
    let lastInCarriage: boolean | null = null;
    let portalsPublished = false;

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
      cssCamera.aspect = w / h;
      cssCamera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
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

    const syncCssBoardToMesh = (key: BoardDomKey, mesh: THREE.Mesh, focus: number) => {
      const entry = cssObjects.get(key);
      if (!entry) return;
      if (focus < 0.02) {
        if (entry.el.style.visibility !== 'hidden') {
          entry.el.style.visibility = 'hidden';
          entry.el.style.opacity = '0';
          entry.el.style.pointerEvents = 'none';
        }
        return;
      }
      mesh.matrixWorld.decompose(tmpPos, tmpQuat, tmpScale);
      entry.obj.position.copy(tmpPos).multiplyScalar(CSS_SCALE);
      entry.obj.quaternion.copy(tmpQuat);
      entry.el.style.visibility = 'visible';
      entry.el.style.opacity = focus > 0.99 ? '1' : focus.toFixed(3);
      entry.el.style.pointerEvents = focus > 0.65 ? 'auto' : 'none';
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (!portalsPublished) {
        portalsPublished = true;
        setPortalNodes(mounts);
      }

      if (hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.08));
      lastTime = now;
      const rm = reducedMotion.matches;
      elapsed += rm ? 0 : dt;

      // Flush any WebGL transit backing redraws cleanly
      if (dirtyRef.current.all) {
        dirtyRef.current.all = false;
        dirtyRef.current.plates.clear();
        prints.redrawAll(drawOpts());
      } else if (dirtyRef.current.plates.size > 0) {
        const opts = drawOpts();
        for (const key of dirtyRef.current.plates) {
          prints.redrawPlate(key, opts);
        }
        dirtyRef.current.plates.clear();
      }

      const rawT = readScrollT();
      const damp = rm ? 1 : 1 - Math.exp(-dt * 12.5);
      smoothT += (rawT - smoothT) * damp;
      if (Math.abs(rawT - smoothT) < 0.00015) smoothT = rawT;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${smoothT.toFixed(4)})`;
      }

      const goalInterior = stateRef.current.forceInside ? 1 : 0;
      interiorLerp += (goalInterior - interiorLerp) * (rm ? 1 : 1 - Math.exp(-dt * 5.6));

      const pDamp = rm ? 1 : 1 - Math.exp(-dt * 4.5);
      pointerX += ((rm ? 0 : targetPx) - pointerX) * pDamp;
      pointerY += ((rm ? 0 : targetPy) - pointerY) * pDamp;

      // 1. Position Articulated 2-Car Handcrafted Paper Train along spline
      const uLead = scrollToSplineU(smoothT);
      const uRear = Math.max(0.005, uLead - 0.0232);

      curve.getPointAt(uLead, leadPos);
      curve.getTangentAt(uLead, leadTan).normalize();
      leadRight.crossVectors(leadTan, up).normalize();
      leadUp.crossVectors(leadRight, leadTan).normalize();

      const movingFactor = 1 - smoothstep(0.95, 1.0, smoothT);
      const swayRoll = rm ? 0 : Math.sin(elapsed * 2.5) * 0.01 * movingFactor;
      const bobY = rm ? 0 : Math.sin(elapsed * 5.0) * 0.015 * movingFactor;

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

      // Swaying hand straps, Nakazuri posters & gently spinning brass ceiling fans
      for (let i = 0; i < train.straps.length; i++) {
        train.straps[i]!.rotation.z = rm ? 0 : Math.sin(elapsed * 2.3 + i * 0.65) * 0.075 * movingFactor;
        train.straps[i]!.rotation.x = rm ? 0 : Math.cos(elapsed * 1.7 + i * 0.5) * 0.04 * movingFactor;
      }
      for (let i = 0; i < train.nakazuriPivots.length; i++) {
        train.nakazuriPivots[i]!.rotation.x = rm ? 0 : Math.sin(elapsed * 1.55 + i * 0.9) * 0.04 * movingFactor;
        train.nakazuriPivots[i]!.rotation.z = rm ? 0 : Math.cos(elapsed * 1.15 + i * 0.7) * 0.02 * movingFactor;
      }
      for (let i = 0; i < train.ceilingFans.length; i++) {
        train.ceilingFans[i]!.rotation.y = rm ? 0 : elapsed * (2.2 + i * 0.35);
      }

      // 2. Atmosphere, Studio Fill & Moving Directional Shadows
      sampleAtmosphere(smoothT, atmo);
      fog.color.copy(atmo.fogColor);
      fog.density = atmo.fogDensity * 0.82;
      scene.environmentIntensity = THREE.MathUtils.lerp(
        0.65,
        0.24,
        THREE.MathUtils.clamp(atmo.lampIntensity / 2.2, 0, 1),
      );

      sunLight.target.position.copy(leadPos);
      sunLight.position.copy(leadPos).addScaledVector(atmo.sunDir, 95);
      sunLight.color.copy(atmo.sunColor);
      sunLight.intensity = atmo.sunIntensity;

      hemiLight.color.copy(atmo.hemiSky);
      hemiLight.groundColor.copy(atmo.hemiGround);
      hemiLight.intensity = atmo.ambientIntensity;

      const tunnelFactor =
        smoothstep(0.555, 0.57, uLead) * (1 - smoothstep(0.59, 0.605, uLead));
      train.updateLights(atmo.lampIntensity, tunnelFactor);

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
      waterMat.uniforms.uFogDensity!.value = atmo.fogDensity * 0.82;
      waterMat.uniforms.uSunDir!.value.copy(atmo.sunDir);
      waterMat.uniforms.uSunIntensity!.value = atmo.sunIntensity;

      world.updateWorld(elapsed, atmo.cloudLight, atmo.lampIntensity);

      // 3. Responsive Multi-Angle Camera Framing
      const vw = container.clientWidth || window.innerWidth;
      const vh = Math.max(1, container.clientHeight || window.innerHeight);
      sampleCameraRig(
        smoothT,
        leadPos,
        leadTan,
        leadRight,
        leadUp,
        anchors,
        pointerX,
        pointerY,
        vw / vh,
        interiorLerp,
        camPose,
      );
      camera.position.copy(camPose.position);
      camera.lookAt(camPose.lookAt);
      if (Math.abs(camera.fov - camPose.fov) > 0.05) {
        camera.fov = camPose.fov;
        camera.updateProjectionMatrix();
        cssCamera.fov = camPose.fov;
        cssCamera.updateProjectionMatrix();
      }

      // Sync CSS3D camera at 150x world scale so Retina HTML boards render at native 1:1 sharpness!
      cssCamera.position.copy(camera.position).multiplyScalar(CSS_SCALE);
      cssCamera.quaternion.copy(camera.quaternion);
      cssCamera.updateMatrixWorld();

      scene.updateMatrixWorld();
      camera.updateMatrixWorld();

      // 4. Sync Occlusion-Safe Retina CSS3D Boards right onto their 3D WebGL wooden frames
      const exteriorVisibility = 1 - smoothstep(0.15, 0.55, camPose.interiorBlend);
      for (const item of EXTERIOR_STOP_MAP) {
        const mesh = world.boardMeshes.get(item.key);
        if (!mesh) continue;
        const stopAt = STOPS[item.stopIndex]!.at;
        const stopFocus = 1 - smoothstep(0.025, 0.068, Math.abs(smoothT - stopAt));
        syncCssBoardToMesh(item.key, mesh, stopFocus * exteriorVisibility);
      }

      const interiorFocus = smoothstep(0.62, 0.92, camPose.interiorBlend);
      syncCssBoardToMesh('carriagePlaque', train.carriagePlaqueMesh, interiorFocus);
      for (let i = 0; i < train.nakazuriMeshes.length; i++) {
        syncCssBoardToMesh(
          `nakazuri-${i}` as BoardDomKey,
          train.nakazuriMeshes[i]!,
          interiorFocus,
        );
      }

      renderer.render(scene, camera);
      cssRenderer.render(cssScene, cssCamera);

      // 5. Discrete React notification
      const stopIndex = getActiveStopIndex(smoothT);
      const inCarriage = camPose.interiorBlend > 0.55;
      if (stopIndex !== lastStop || atmo.tone !== lastTone || inCarriage !== lastInCarriage) {
        lastStop = stopIndex;
        lastTone = atmo.tone;
        lastInCarriage = inCarriage;
        onStateChangeRef.current({
          stopIndex,
          tone: atmo.tone,
          inCarriage,
          progress: smoothT,
        });
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      setPortalNodes(null);
      envTex.dispose();
      textures.dispose();
      prints.dispose();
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
      if (cssRenderer.domElement.parentNode === cssContainer) {
        cssContainer.removeChild(cssRenderer.domElement);
      }
    };
  }, [progressBarRef]);

  const boardProps: DiegeticBoardsProps = {
    lang,
    selectedRoleIdx,
    activeGroup,
    copiedEmail,
    onJumpStop,
    onSelectRole,
    onSetGroup,
    onOpenProject,
    onCopyEmail,
  };

  return (
    <>
      <div
        ref={webglHostRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#2668a4] via-[#76b4dc] to-[#f7efe0]"
      />
      <div
        ref={cssHostRef}
        id="main-content"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      />
      {portalNodes &&
        ALL_BOARD_KEYS.map((key) =>
          createPortal(renderDiegeticBoard(key, boardProps), portalNodes[key], key),
        )}
    </>
  );
}
