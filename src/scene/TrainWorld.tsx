'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { STOPS, type Lang, type ProjectGroup, type StopId } from '../content';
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
import {
  createDiegeticPrints,
  type HotspotAction,
  type PlateKey,
} from './paperPrints';
import { buildPaperTrain } from './buildPaperTrain';
import { buildPaperWorld } from './buildPaperWorld';

function plateForHotspotId(id: string | null): PlateKey | null {
  if (!id) return null;
  if (id.startsWith('dep-')) return 'departureSign';
  if (id.startsWith('role-')) return 'carriagePlaque';
  if (id.startsWith('proj-')) return 'projectsBoard';
  if (id.startsWith('lead-')) return 'villageBoard';
  if (id.startsWith('term-')) return 'terminalBoard';
  return null;
}

export type WorldFrameEvent = {
  stopIndex: number;
  tone: 'day' | 'dusk' | 'night';
  inCarriage: boolean;
  progress: number;
};

export type ActiveHotspotItem = {
  id: string;
  label: string;
  action: HotspotAction;
  /** Either a board plateKey or 'nakazuri' for hanging carriage placards. */
  sourceKey: PlateKey | 'nakazuri';
  nakazuriIdx?: number;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
};

type TrainWorldProps = {
  lang: Lang;
  selectedRoleIdx: number;
  activeGroup: 'all' | ProjectGroup;
  copiedEmail: boolean;
  forceInside: boolean;
  /** Externally hovered/focused hotspot ID (from keyboard focus or projected overlay). */
  externalHoveredId: string | null;
  onStateChange: (ev: WorldFrameEvent) => void;
  onHotspotsChange: (items: ActiveHotspotItem[]) => void;
  onHotspotAction: (action: HotspotAction) => void;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  hotspotElsRef: React.RefObject<Map<string, HTMLElement>>;
};

const STOP_TO_PLATE: Record<StopId, PlateKey | null> = {
  departure: 'departureSign',
  coast: 'aboutBoard',
  viaduct: 'carriagePlaque',
  'sea-crossing': 'projectsBoard',
  'cedar-town': 'villageBoard',
  overlook: 'timetableBoard',
  terminal: 'terminalBoard',
};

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
  externalHoveredId,
  onStateChange,
  onHotspotsChange,
  onHotspotAction,
  progressBarRef,
  hotspotElsRef,
}: TrainWorldProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    lang,
    selectedRoleIdx,
    activeGroup,
    copiedEmail,
    forceInside,
    externalHoveredId,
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
      if (prev.externalHoveredId !== externalHoveredId) {
        const p1 = plateForHotspotId(prev.externalHoveredId);
        const p2 = plateForHotspotId(externalHoveredId);
        if (p1) dirtyRef.current.plates.add(p1);
        if (p2) dirtyRef.current.plates.add(p2);
      }
    }
    stateRef.current = {
      lang,
      selectedRoleIdx,
      activeGroup,
      copiedEmail,
      forceInside,
      externalHoveredId,
    };
  }, [lang, selectedRoleIdx, activeGroup, copiedEmail, forceInside, externalHoveredId]);

  const callbacksRef = useRef({ onStateChange, onHotspotsChange, onHotspotAction });
  useEffect(() => {
    callbacksRef.current = { onStateChange, onHotspotsChange, onHotspotAction };
  }, [onStateChange, onHotspotsChange, onHotspotAction]);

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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
      renderer.setSize(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight,
      );
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const envTex = createDioramaStudioEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.58;

    const fog = new THREE.FogExp2(0xece5d4, 0.0022);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.12,
      1150,
    );

    // ---- Paper-Craft Textures & High-DPI Archival Printed Boards ----
    const textures = createPaperTextures();
    const prints = createDiegeticPrints(renderer.capabilities.getMaxAnisotropy());
    const initialDrawOpts = () => ({
      lang: stateRef.current.lang,
      selectedRoleIdx: stateRef.current.selectedRoleIdx,
      activeGroup: stateRef.current.activeGroup,
      copiedEmail: stateRef.current.copiedEmail,
      hoveredId: rayHoveredId ?? stateRef.current.externalHoveredId,
    });

    let rayHoveredId: string | null = null;
    let rayHoveredPlate: PlateKey | null = null;

    prints.redrawAll(initialDrawOpts());

    // Redraw all 3D printed paper boards once Google Fonts (Newsreader + Plus Jakarta Sans) finish loading!
    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          dirtyRef.current.all = true;
        }
      });
    }

    // ---- Watercolor-on-Cotton Sky Dome & Pleated Paper Ocean ----
    const skyMat = createPaperSkyMaterial();
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 20), skyMat);
    scene.add(skyMesh);

    const waterMat = createPaperOceanMaterial();
    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500, 88, 88), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(40, -0.05, -310);
    scene.add(waterMesh);

    // ---- Warm Tabletop Diorama Directional Sun + Soft Hemisphere Fill ----
    const sunLight = new THREE.DirectionalLight(0xfff5dc, 2.35);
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

    const hemiLight = new THREE.HemisphereLight(0x9fd0f2, 0x677c58, 0.78);
    scene.add(hemiLight);

    // ---- Shared Spline, Board Anchors, Paper World & 2-Car Paper Train ----
    const curve = createTrackCurve();
    const anchors = computeBoardAnchors(curve);
    const world = buildPaperWorld(curve, anchors, textures, prints);
    scene.add(world.root);

    const train = buildPaperTrain(textures, prints);
    scene.add(train.leadCar, train.rearCar);

    // Lookup map for all 3D interactive meshes + plane dimensions for screen projection
    const plateMeshMap = new Map<PlateKey, { mesh: THREE.Mesh; w: number; h: number }>();
    for (const [key, mesh] of world.boardMeshes.entries()) {
      const geo = mesh.geometry as THREE.PlaneGeometry;
      const params = geo.parameters;
      plateMeshMap.set(key as PlateKey, { mesh, w: params.width, h: params.height });
    }
    const plaqueParams = (train.carriagePlaqueMesh.geometry as THREE.PlaneGeometry).parameters;
    plateMeshMap.set('carriagePlaque', {
      mesh: train.carriagePlaqueMesh,
      w: plaqueParams.width,
      h: plaqueParams.height,
    });

    const interactiveMeshes: THREE.Object3D[] = [
      ...world.boardMeshes.values(),
      train.carriagePlaqueMesh,
      ...train.nakazuriMeshes,
    ];

    // ---- 3D Raycaster for direct hover & click on physical paper boards & hanging Nakazuri ----
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const hitTest = (
      clientX: number,
      clientY: number,
    ): { id: string; plate: PlateKey | null; action: HotspotAction } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length === 0) return null;

      const hit = hits[0]!;
      const ud = hit.object.userData as
        | { diegeticType: 'nakazuri'; roleIndex: number }
        | { diegeticType: 'board'; boardKey: PlateKey };

      if (ud.diegeticType === 'nakazuri') {
        return {
          id: `nakazuri-${ud.roleIndex}`,
          plate: null,
          action: { kind: 'selectRole', roleIndex: ud.roleIndex },
        };
      }

      if (ud.diegeticType === 'board' && hit.uv) {
        const plate = prints.getPlate(ud.boardKey);
        const u = hit.uv.x;
        const v = 1 - hit.uv.y;
        for (const hs of plate.hotspots) {
          if (u >= hs.u0 && u <= hs.u1 && v >= hs.v0 && v <= hs.v1) {
            return { id: hs.id, plate: ud.boardKey, action: hs.action };
          }
        }
      }
      return null;
    };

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
    const projCorner = new THREE.Vector3();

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
    let lastHotspotSig = '';
    let activeHotspots: ActiveHotspotItem[] = [];

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetPy = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

      const hit = hitTest(e.clientX, e.clientY);
      const nextId = hit ? hit.id : null;
      const nextPlate = hit ? hit.plate : null;

      renderer.domElement.style.cursor = nextId ? 'pointer' : 'default';

      if (nextId !== rayHoveredId) {
        if (rayHoveredPlate) dirtyRef.current.plates.add(rayHoveredPlate);
        if (nextPlate) dirtyRef.current.plates.add(nextPlate);
        rayHoveredId = nextId;
        rayHoveredPlate = nextPlate;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onCanvasClick = (e: MouseEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 10) return;
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) {
        callbacksRef.current.onHotspotAction(hit.action);
      }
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
    renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
    renderer.domElement.addEventListener('click', onCanvasClick);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    /** Syncs active stop's interactive hotspot metadata into the transparent accessible DOM layer. */
    const computeActiveHotspots = (stopIdx: number, inCarriage: boolean): ActiveHotspotItem[] => {
      const stop = STOPS[stopIdx];
      if (!stop) return [];
      const items: ActiveHotspotItem[] = [];

      if (inCarriage) {
        // 4 overhead clickable Nakazuri hanging placards
        const names = [
          'PGAS · SCADA & Automation',
          'FTUI · Engineering Mathematics 2 TA',
          'FTUI · Computational Thinking TA',
          'EXERCISE FTUI · Software Engineer',
        ];
        names.forEach((label, i) => {
          items.push({
            id: `nakazuri-${i}`,
            label,
            action: { kind: 'selectRole', roleIndex: i },
            sourceKey: 'nakazuri',
            nakazuriIdx: i,
            u0: 0,
            v0: 0,
            u1: 1,
            v1: 1,
          });
        });
        const plaque = prints.getPlate('carriagePlaque');
        for (const hs of plaque.hotspots) {
          items.push({ ...hs, sourceKey: 'carriagePlaque' });
        }
        return items;
      }

      const key = STOP_TO_PLATE[stop.id];
      if (!key) return [];
      const plate = prints.getPlate(key);
      for (const hs of plate.hotspots) {
        items.push({ ...hs, sourceKey: key });
      }
      return items;
    };

    /** Projects every active 3D hotspot rect onto viewport CSS coordinates directly on DOM elements. */
    const projectHotspotsToDOM = (vw: number, vh: number) => {
      const map = hotspotElsRef.current;
      if (!map || activeHotspots.length === 0) return;

      for (const item of activeHotspots) {
        const el = map.get(item.id);
        if (!el) continue;

        let mesh: THREE.Mesh | undefined;
        let pw = 1;
        let ph = 1;

        if (item.sourceKey === 'nakazuri' && item.nakazuriIdx !== undefined) {
          mesh = train.nakazuriMeshes[item.nakazuriIdx];
          pw = 0.4;
          ph = 0.54;
        } else if (item.sourceKey !== 'nakazuri') {
          const entry = plateMeshMap.get(item.sourceKey);
          if (entry) {
            mesh = entry.mesh;
            pw = entry.w;
            ph = entry.h;
          }
        }

        if (!mesh) {
          el.style.display = 'none';
          continue;
        }

        const lx0 = (item.u0 - 0.5) * pw;
        const lx1 = (item.u1 - 0.5) * pw;
        const ly0 = (0.5 - item.v0) * ph;
        const ly1 = (0.5 - item.v1) * ph;

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let visible = true;

        const corners: [number, number][] = [
          [lx0, ly0],
          [lx1, ly0],
          [lx0, ly1],
          [lx1, ly1],
        ];
        for (const [cx, cy] of corners) {
          projCorner.set(cx, cy, 0.015).applyMatrix4(mesh.matrixWorld).project(camera);
          if (projCorner.z >= 1 || projCorner.z <= -1) {
            visible = false;
            break;
          }
          const sx = (projCorner.x * 0.5 + 0.5) * vw;
          const sy = (-projCorner.y * 0.5 + 0.5) * vh;
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }

        const bw = maxX - minX;
        const bh = maxY - minY;
        if (
          !visible ||
          bw < 14 ||
          bh < 14 ||
          maxX < 0 ||
          minX > vw ||
          maxY < 0 ||
          minY > vh
        ) {
          el.style.display = 'none';
          continue;
        }

        el.style.display = 'block';
        el.style.left = `${minX.toFixed(1)}px`;
        el.style.top = `${minY.toFixed(1)}px`;
        el.style.width = `${bw.toFixed(1)}px`;
        el.style.height = `${bh.toFixed(1)}px`;
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.08));
      lastTime = now;
      const rm = reducedMotion.matches;
      elapsed += rm ? 0 : dt;

      // Flush any pending 3D paper texture redraws cleanly before rendering
      if (dirtyRef.current.all) {
        dirtyRef.current.all = false;
        dirtyRef.current.plates.clear();
        prints.redrawAll(initialDrawOpts());
        lastHotspotSig = ''; // Force hotspot sync after redraw
      } else if (dirtyRef.current.plates.size > 0) {
        const opts = initialDrawOpts();
        for (const key of dirtyRef.current.plates) {
          prints.redrawPlate(key, opts);
        }
        dirtyRef.current.plates.clear();
        lastHotspotSig = '';
      }

      const rawT = readScrollT();
      const damp = rm ? 1 : 1 - Math.exp(-dt * 12.0);
      smoothT += (rawT - smoothT) * damp;
      if (Math.abs(rawT - smoothT) < 0.00015) smoothT = rawT;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${smoothT.toFixed(4)})`;
      }

      const goalInterior = stateRef.current.forceInside ? 1 : 0;
      interiorLerp += (goalInterior - interiorLerp) * (rm ? 1 : 1 - Math.exp(-dt * 5.2));

      const pDamp = rm ? 1 : 1 - Math.exp(-dt * 4.5);
      pointerX += ((rm ? 0 : targetPx) - pointerX) * pDamp;
      pointerY += ((rm ? 0 : targetPy) - pointerY) * pDamp;

      // 1. Position Articulated 2-Car Paper Train along spline
      const uLead = scrollToSplineU(smoothT);
      const uRear = Math.max(0.005, uLead - 0.0232);

      curve.getPointAt(uLead, leadPos);
      curve.getTangentAt(uLead, leadTan).normalize();
      leadRight.crossVectors(leadTan, up).normalize();
      leadUp.crossVectors(leadRight, leadTan).normalize();

      const movingFactor = 1 - smoothstep(0.95, 1.0, smoothT);
      const swayRoll = rm ? 0 : Math.sin(elapsed * 2.5) * 0.01 * movingFactor;
      const bobY = rm ? 0 : Math.sin(elapsed * 5.0) * 0.016 * movingFactor;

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

      // Gentle sway on hanging commuter rings & overhead Nakazuri cardstock placards
      for (let i = 0; i < train.straps.length; i++) {
        train.straps[i]!.rotation.z = rm ? 0 : Math.sin(elapsed * 2.3 + i * 0.65) * 0.075 * movingFactor;
        train.straps[i]!.rotation.x = rm ? 0 : Math.cos(elapsed * 1.7 + i * 0.5) * 0.04 * movingFactor;
      }
      for (let i = 0; i < train.nakazuriPivots.length; i++) {
        train.nakazuriPivots[i]!.rotation.x = rm ? 0 : Math.sin(elapsed * 1.55 + i * 0.9) * 0.055 * movingFactor;
        train.nakazuriPivots[i]!.rotation.z = rm ? 0 : Math.cos(elapsed * 1.15 + i * 0.7) * 0.028 * movingFactor;
      }

      // 2. Atmosphere, Studio Fill & Moving Directional Paper Shadows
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
        smoothstep(0.595, 0.612, uLead) * (1 - smoothstep(0.645, 0.662, uLead));
      train.updateLights(atmo.lampIntensity, tunnelFactor);

      // Watercolor sky dome & pleated paper ocean uniforms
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

      // 3. Responsive Multi-Angle Camera Framing Around Physical 3D Boards & Carriage Interior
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
      }

      // Ensure matrices are fresh before rendering and projecting hotspots
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      renderer.render(scene, camera);

      // 4. Discrete React notification & 3D-to-screen accessible hotspot projection
      const stopIndex = getActiveStopIndex(smoothT);
      const inCarriage = camPose.interiorBlend > 0.55;
      if (stopIndex !== lastStop || atmo.tone !== lastTone || inCarriage !== lastInCarriage) {
        lastStop = stopIndex;
        lastTone = atmo.tone;
        lastInCarriage = inCarriage;
        callbacksRef.current.onStateChange({
          stopIndex,
          tone: atmo.tone,
          inCarriage,
          progress: smoothT,
        });
      }

      const nextList = computeActiveHotspots(stopIndex, inCarriage);
      const sig = `${stopIndex}|${inCarriage}|${stateRef.current.lang}|${stateRef.current.activeGroup}|${stateRef.current.selectedRoleIdx}|${stateRef.current.copiedEmail}|${nextList.map((i) => i.id).join(',')}`;
      if (sig !== lastHotspotSig) {
        lastHotspotSig = sig;
        activeHotspots = nextList;
        callbacksRef.current.onHotspotsChange(nextList);
      }

      projectHotspotsToDOM(vw, vh);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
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
    };
  }, [progressBarRef, hotspotElsRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#2b6fa8] via-[#7ab4db] to-[#f4eddc]"
    />
  );
}
