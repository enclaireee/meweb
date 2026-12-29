import * as THREE from 'three';
import {
  journey,
  profile,
  projects,
  ui,
  type Lang,
  type ProjectGroup,
} from '../content';

export type HotspotAction =
  | { kind: 'jump'; stopIndex: number }
  | { kind: 'selectRole'; roleIndex: number }
  | { kind: 'setGroup'; group: 'all' | ProjectGroup }
  | { kind: 'openProject'; projectId: string }
  | { kind: 'copyEmail' }
  | { kind: 'mailto'; email: string }
  | { kind: 'downloadCv'; href: string }
  | { kind: 'external'; href: string };

export type PrintedHotspot = {
  id: string;
  label: string;
  /** Normalized canvas rect [0..1]: u0..u1 left-to-right, v0..v1 top-to-bottom. */
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  action: HotspotAction;
};

export type PrintedPlate = {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  hotspots: PrintedHotspot[];
  width: number;
  height: number;
};

const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';
const SANS = '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';

const INK = '#0f1924';
const INK_MUTED = '#263444';
const INK_FAINT = '#434d59';
const VERMILION = '#b83c22';
const PINE = '#1b4734';
const GOLD = '#9c6b1c';

function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Paint authentic 300gsm archival cotton paper or warm backlit washi paper background. */
function drawPaperGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: 'cotton' | 'washi',
  seed: number,
) {
  const rng = makeRng(seed);
  const bg = variant === 'cotton' ? '#f7f1e3' : '#fdf2d8';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm soft center vignette for backlit washi / gentle studio edge shade for cotton
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.1, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  if (variant === 'washi') {
    grad.addColorStop(0, 'rgba(255, 250, 232, 0.48)');
    grad.addColorStop(0.65, 'rgba(248, 224, 174, 0.12)');
    grad.addColorStop(1, 'rgba(180, 128, 62, 0.24)');
  } else {
    grad.addColorStop(0, 'rgba(255, 253, 248, 0.34)');
    grad.addColorStop(0.75, 'rgba(226, 214, 190, 0.08)');
    grad.addColorStop(1, 'rgba(148, 130, 102, 0.22)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  const fiberCount = variant === 'washi' ? 320 : 220;
  for (let i = 0; i < fiberCount; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const len = 10 + rng() * (variant === 'washi' ? 42 : 20);
    const a = rng() * Math.PI * 2;
    ctx.strokeStyle =
      variant === 'washi'
        ? rng() > 0.45
          ? 'rgba(182,142,88,0.16)'
          : 'rgba(255,250,235,0.28)'
        : 'rgba(155,140,115,0.12)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  // Crisp inner printed archival hairline border + tiny brass corner rivets
  const pad = Math.round(Math.min(w, h) * 0.042);
  ctx.strokeStyle = 'rgba(22, 34, 48, 0.18)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Subtle inner double hairline
  ctx.strokeStyle = 'rgba(22, 34, 48, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);

  // Corner brass pinheads
  const pinOff = pad + 26;
  const pins = [
    [pinOff, pinOff],
    [w - pinOff, pinOff],
    [pinOff, h - pinOff],
    [w - pinOff, h - pinOff],
  ];
  for (const [px, py] of pins) {
    ctx.fillStyle = '#c49848';
    ctx.beginPath();
    ctx.arc(px!, py!, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,210,0.65)';
    ctx.beginPath();
    ctx.arc(px! - 2, py! - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Word-wrap helper returning the bottom Y after drawing. */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 20,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let cy = y;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i]!;
    if (ctx.measureText(test).width > maxWidth && line) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(`${line.trim()}…`, x, cy);
        return cy + lineHeight;
      }
      ctx.fillText(line, x, cy);
      line = words[i]!;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

/** Draw a tactile printed paper stamp / button & return its normalized UV hitbox. */
function drawInkButton(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  x: number,
  y: number,
  bw: number,
  bh: number,
  label: string,
  style: 'primary' | 'outline' | 'tab-active' | 'tab-idle',
  id: string,
  action: HotspotAction,
  hoveredId: string | null,
): PrintedHotspot {
  const hovered = hoveredId === id;
  ctx.save();

  const r = bh * 0.48;
  ctx.beginPath();
  ctx.roundRect(x, y, bw, bh, r);

  if (style === 'primary' || style === 'tab-active') {
    ctx.fillStyle = hovered ? '#a93820' : style === 'primary' ? VERMILION : INK;
    ctx.fill();
    ctx.fillStyle = '#faf5eb';
  } else if (style === 'outline') {
    ctx.fillStyle = hovered ? 'rgba(194, 70, 43, 0.12)' : 'rgba(22, 34, 48, 0.04)';
    ctx.fill();
    ctx.strokeStyle = hovered ? VERMILION : 'rgba(22, 34, 48, 0.34)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = hovered ? VERMILION : INK;
  } else {
    ctx.fillStyle = hovered ? 'rgba(22, 34, 48, 0.08)' : 'transparent';
    ctx.fill();
    ctx.strokeStyle = 'rgba(22, 34, 48, 0.2)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = INK_MUTED;
  }

  ctx.font = `600 ${Math.round(bh * 0.42)}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + bw / 2, y + bh / 2 + 1);
  ctx.restore();

  return {
    id,
    label,
    u0: x / w,
    v0: y / h,
    u1: (x + bw) / w,
    v1: (y + bh) / h,
    action,
  };
}

function createPlate(width: number, height: number, maxAnisotropy: number): PrintedPlate {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return { canvas, texture, hotspots: [], width, height };
}

export type PlateKey =
  | 'departureSign'
  | 'aboutBoard'
  | 'carriagePlaque'
  | 'projectsBoard'
  | 'villageBoard'
  | 'timetableBoard'
  | 'terminalBoard';

export type RedrawOpts = {
  lang: Lang;
  selectedRoleIdx: number;
  activeGroup: 'all' | ProjectGroup;
  copiedEmail: boolean;
  hoveredId: string | null;
};

export type DiegeticPrints = {
  departureSign: PrintedPlate;
  aboutBoard: PrintedPlate;
  nakazuri: PrintedPlate[];
  carriagePlaque: PrintedPlate;
  projectsBoard: PrintedPlate;
  villageBoard: PrintedPlate;
  timetableBoard: PrintedPlate;
  terminalBoard: PrintedPlate;
  getPlate: (key: PlateKey) => PrintedPlate;
  redrawPlate: (key: PlateKey | 'nakazuri', opts: RedrawOpts) => void;
  redrawAll: (opts: RedrawOpts) => void;
  dispose: () => void;
};

/**
 * Allocates and manages all crisp high-DPI printed 3D paper-world textures.
 */
export function createDiegeticPrints(maxAnisotropy: number): DiegeticPrints {
  const departureSign = createPlate(1600, 960, maxAnisotropy);
  const aboutBoard = createPlate(1600, 1240, maxAnisotropy);
  const nakazuri = [0, 1, 2, 3].map(() => createPlate(680, 960, maxAnisotropy));
  const carriagePlaque = createPlate(1640, 1140, maxAnisotropy);
  const projectsBoard = createPlate(1800, 1340, maxAnisotropy);
  const villageBoard = createPlate(1840, 1300, maxAnisotropy);
  const timetableBoard = createPlate(1720, 1260, maxAnisotropy);
  const terminalBoard = createPlate(1720, 1200, maxAnisotropy);

  function redrawDeparture(lang: Lang, hoveredId: string | null) {
    const p = departureSign;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'cotton', 101);
    p.hotspots = [];

    // Subtle railway station departure stamp bar
    ctx.fillStyle = VERMILION;
    ctx.font = `600 32px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? 'COASTAL PAPER LINE · 14:00 DEPARTURE' : 'JALUR PESISIR KERTAS · 14:00 BERANGKAT', 110, 108);

    // Monumental serif name printed cleanly onto the bluff archival board
    ctx.fillStyle = INK;
    ctx.font = `500 132px ${SERIF}`;
    ctx.fillText('Muhammad', 106, 185);
    ctx.fillText('Fatih Zamzami', 106, 322);

    // Rule
    ctx.strokeStyle = 'rgba(22,34,48,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(110, 486);
    ctx.lineTo(w - 110, 486);
    ctx.stroke();

    // Subtitle & concise intro
    ctx.fillStyle = PINE;
    ctx.font = `600 40px ${SANS}`;
    ctx.fillText(journey.hero.subtitle[lang], 110, 524);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 39px ${SANS}`;
    drawWrappedText(ctx, journey.hero.line[lang], 110, 594, w - 220, 54, 2);

    // Tactile ink-stamped actions printed right onto the board
    p.hotspots.push(
      drawInkButton(
        ctx,
        w,
        h,
        110,
        740,
        410,
        92,
        `${ui.scrollCue[lang]} ↓`,
        'primary',
        'dep-ride',
        { kind: 'jump', stopIndex: 1 },
        hoveredId,
      ),
      drawInkButton(
        ctx,
        w,
        h,
        552,
        740,
        340,
        92,
        `${ui.nav.work[lang]} →`,
        'outline',
        'dep-work',
        { kind: 'jump', stopIndex: 3 },
        hoveredId,
      ),
    );
    p.texture.needsUpdate = true;
  }

  function redrawAbout(lang: Lang) {
    const p = aboutBoard;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'cotton', 202);
    p.hotspots = [];

    ctx.fillStyle = VERMILION;
    ctx.font = `600 32px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? '15:15 · THE COAST' : '15:15 · PESISIR', 110, 108);

    ctx.fillStyle = INK;
    ctx.font = `500 108px ${SERIF}`;
    ctx.fillText(journey.about.heading[lang], 106, 168);

    ctx.strokeStyle = 'rgba(15,25,36,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(110, 306);
    ctx.lineTo(w - 110, 306);
    ctx.stroke();

    let cy = 362;
    journey.about.paragraphs.forEach((para, idx) => {
      ctx.fillStyle = idx === 0 ? INK : INK_MUTED;
      ctx.font = idx === 0 ? `500 41px ${SANS}` : `500 37px ${SANS}`;
      cy = drawWrappedText(ctx, para[lang], 110, cy, w - 220, 58, 5) + 34;
    });

    p.texture.needsUpdate = true;
  }

  function redrawNakazuri(lang: Lang, selectedRoleIdx: number) {
    const shortLabels = [
      { org: 'PT PGAS', sub: 'SCADA & Automation' },
      { org: 'FTUI · Math 2', sub: lang === 'en' ? 'Teaching Assistant' : 'Asisten Dosen' },
      { org: 'FTUI · Comp. Thinking', sub: lang === 'en' ? 'Teaching Assistant' : 'Asisten Dosen' },
      { org: 'EXERCISE FTUI', sub: 'Software Engineer' },
    ];
    journey.experience.roles.forEach((role, i) => {
      const p = nakazuri[i]!;
      const ctx = p.canvas.getContext('2d')!;
      const { width: w, height: h } = p;
      const active = i === selectedRoleIdx;
      drawPaperGround(ctx, w, h, 'cotton', 300 + i);
      p.hotspots = [];

      // Colored Japanese train poster header stripe
      ctx.fillStyle = active ? VERMILION : PINE;
      ctx.fillRect(46, 46, w - 92, 112);

      ctx.fillStyle = '#faf5eb';
      ctx.font = `600 32px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${i + 1}`, w / 2, 102);

      ctx.fillStyle = INK;
      ctx.font = `600 60px ${SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      drawWrappedText(ctx, shortLabels[i]!.org, w / 2, 212, w - 108, 72, 2);

      ctx.fillStyle = active ? VERMILION : INK_MUTED;
      ctx.font = `600 40px ${SANS}`;
      drawWrappedText(ctx, shortLabels[i]!.sub, w / 2, 396, w - 108, 52, 2);

      ctx.strokeStyle = 'rgba(15,25,36,0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(100, 540);
      ctx.lineTo(w - 100, 540);
      ctx.stroke();

      ctx.fillStyle = INK_MUTED;
      ctx.font = `600 36px ${SANS}`;
      ctx.fillText(role.period[lang], w / 2, 588);

      // Active vermilion circle seal at bottom
      if (active) {
        ctx.strokeStyle = VERMILION;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(w / 2, 778, 66, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = VERMILION;
        ctx.font = `700 30px ${SANS}`;
        ctx.textBaseline = 'middle';
        ctx.fillText(lang === 'en' ? 'READING' : 'AKTIF', w / 2, 780);
      } else {
        ctx.fillStyle = INK_FAINT;
        ctx.font = `600 30px ${SANS}`;
        ctx.fillText(lang === 'en' ? 'CLICK TO READ' : 'KLIK UNTUK BACA', w / 2, 762);
      }

      p.texture.needsUpdate = true;
    });
  }

  function redrawCarriagePlaque(lang: Lang, selectedRoleIdx: number, hoveredId: string | null) {
    const p = carriagePlaque;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'cotton', 350);
    p.hotspots = [];

    const role = journey.experience.roles[selectedRoleIdx] ?? journey.experience.roles[0]!;

    ctx.fillStyle = VERMILION;
    ctx.font = `600 30px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? '16:30 · INSIDE CARRIAGE · THE VIADUCT' : '16:30 · DALAM GERBONG · JEMBATAN', 105, 96);

    ctx.fillStyle = INK;
    ctx.font = `500 92px ${SERIF}`;
    ctx.fillText(journey.experience.heading[lang], 102, 146);

    // 4 clickable printed role tabs right on the wooden carriage plaque
    const tabLabels = [
      'PGAS · SCADA',
      lang === 'en' ? 'Adv. Math TA' : 'Asdos Mattek 2',
      lang === 'en' ? 'Comp. Thinking TA' : 'Asdos CT',
      'EXERCISE FTUI',
    ];
    let tx = 105;
    tabLabels.forEach((lbl, i) => {
      const bw = Math.max(250, lbl.length * 20 + 62);
      p.hotspots.push(
        drawInkButton(
          ctx,
          w,
          h,
          tx,
          274,
          bw,
          68,
          lbl,
          i === selectedRoleIdx ? 'tab-active' : 'tab-idle',
          `role-tab-${i}`,
          { kind: 'selectRole', roleIndex: i },
          hoveredId,
        ),
      );
      tx += bw + 18;
    });

    ctx.strokeStyle = 'rgba(22,34,48,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(105, 376);
    ctx.lineTo(w - 105, 376);
    ctx.stroke();

    // Active role details
    ctx.fillStyle = INK;
    ctx.font = `600 58px ${SERIF}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const afterTitle = drawWrappedText(ctx, role.title[lang], 105, 412, w - 210, 70, 2);

    ctx.fillStyle = PINE;
    ctx.font = `600 36px ${SANS}`;
    const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
    ctx.fillText(`${orgText}   ·   ${role.period[lang]}`, 105, afterTitle + 8);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 38px ${SANS}`;
    const afterSummary = drawWrappedText(ctx, role.summary[lang], 105, afterTitle + 76, w - 210, 56, 4);

    if (role.highlights.length > 0) {
      ctx.fillStyle = INK;
      ctx.font = `400 34px ${SANS}`;
      drawWrappedText(ctx, `•  ${role.highlights[0]![lang]}`, 105, afterSummary + 22, w - 210, 48, 3);
    }

    if (role.projectId) {
      p.hotspots.push(
        drawInkButton(
          ctx,
          w,
          h,
          105,
          h - 196,
          470,
          82,
          `${ui.projects.related[lang]} →`,
          'primary',
          'role-open-proj',
          { kind: 'openProject', projectId: role.projectId },
          hoveredId,
        ),
      );
    }

    p.texture.needsUpdate = true;
  }

  function redrawProjects(lang: Lang, activeGroup: 'all' | ProjectGroup, hoveredId: string | null) {
    const p = projectsBoard;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'cotton', 404);
    p.hotspots = [];

    ctx.fillStyle = VERMILION;
    ctx.font = `600 30px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? '17:45 · SEA CROSSING GALLERY' : '17:45 · GALERI LINTAS LAUT', 105, 92);

    ctx.fillStyle = INK;
    ctx.font = `500 94px ${SERIF}`;
    ctx.fillText(journey.projectsSection.heading[lang], 102, 142);

    // Filter stamp tabs
    const groups: ('all' | ProjectGroup)[] = ['all', 'web', 'data', 'hardware'];
    let gx = 105;
    groups.forEach((g) => {
      const label = g === 'all' ? ui.projects.all[lang] : ui.projects.groups[g][lang];
      const bw = Math.max(150, label.length * 20 + 62);
      p.hotspots.push(
        drawInkButton(
          ctx,
          w,
          h,
          gx,
          266,
          bw,
          64,
          label,
          activeGroup === g ? 'tab-active' : 'tab-idle',
          `proj-filter-${g}`,
          { kind: 'setGroup', group: g },
          hoveredId,
        ),
      );
      gx += bw + 18;
    });

    const list = activeGroup === 'all' ? projects : projects.filter((pr) => pr.group === activeGroup);

    // 2-column crisp archival index grid so all 8 projects fit visibly without scrolling!
    const colW = (w - 260) / 2;
    const startY = 376;
    const rowH = 212;

    list.forEach((proj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const rx = 105 + col * (colW + 50);
      const ry = startY + row * rowH;
      const hid = `proj-item-${proj.id}`;
      const isHov = hoveredId === hid;

      // Subtle ruled paper card cell integrated into the single board
      ctx.save();
      ctx.fillStyle = isHov ? 'rgba(184, 60, 34, 0.11)' : 'rgba(15, 25, 36, 0.036)';
      ctx.strokeStyle = isHov ? VERMILION : 'rgba(15, 25, 36, 0.24)';
      ctx.lineWidth = isHov ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, colW, rowH - 22, 12);
      ctx.fill();
      ctx.stroke();

      const full = proj.title[lang];
      const cut = full.indexOf(': ');
      const shortName = cut > 0 ? full.slice(0, cut) : full;
      const sub = cut > 0 ? full.slice(cut + 2) : proj.summary[lang];

      // Group badge dot + period
      const dotCol = proj.group === 'web' ? PINE : proj.group === 'data' ? GOLD : VERMILION;
      ctx.fillStyle = dotCol;
      ctx.beginPath();
      ctx.arc(rx + 32, ry + 38, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = INK_FAINT;
      ctx.font = `600 25px ${SANS}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(ui.projects.groups[proj.group][lang], rx + 52, ry + 38);

      ctx.textAlign = 'right';
      ctx.fillText(proj.period[lang], rx + colW - 28, ry + 38);

      // Project title (cleanly ellipsized so long titles never collide with the right arrow)
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = isHov ? VERMILION : INK;
      ctx.font = `600 39px ${SERIF}`;
      const maxTitleW = colW - 96;
      let displayTitle = shortName;
      if (ctx.measureText(displayTitle).width > maxTitleW) {
        while (displayTitle.length > 4 && ctx.measureText(`${displayTitle}…`).width > maxTitleW) {
          displayTitle = displayTitle.slice(0, -1).trimEnd();
        }
        displayTitle = `${displayTitle}…`;
      }
      ctx.fillText(displayTitle, rx + 26, ry + 66);

      // Arrow cue
      ctx.fillStyle = isHov ? VERMILION : INK;
      ctx.font = `600 34px ${SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText('→', rx + colW - 26, ry + 68);

      // Subtitle
      ctx.textAlign = 'left';
      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 27px ${SANS}`;
      drawWrappedText(ctx, sub, rx + 26, ry + 120, colW - 52, 34, 2);
      ctx.restore();

      p.hotspots.push({
        id: hid,
        label: shortName,
        u0: rx / w,
        v0: ry / h,
        u1: (rx + colW) / w,
        v1: (ry + rowH - 22) / h,
        action: { kind: 'openProject', projectId: proj.id },
      });
    });

    p.texture.needsUpdate = true;
  }

  function redrawVillage(lang: Lang, hoveredId: string | null) {
    const p = villageBoard;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'washi', 505);
    p.hotspots = [];

    ctx.fillStyle = VERMILION;
    ctx.font = `600 30px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? '18:45 · PAPER LANTERN VILLAGE' : '18:45 · DESA LENTERA KERTAS', 105, 92);

    ctx.fillStyle = INK;
    ctx.font = `500 88px ${SERIF}`;
    ctx.fillText(journey.leadership.heading[lang], 102, 142);

    ctx.strokeStyle = 'rgba(22,34,48,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(105, 258);
    ctx.lineTo(w - 105, 258);
    ctx.stroke();

    // Vertical wooden shoji muntin divider
    const splitX = Math.round(w * 0.59);
    ctx.beginPath();
    ctx.moveTo(splitX, 290);
    ctx.lineTo(splitX, h - 105);
    ctx.stroke();

    // Left column: 4 Leadership Roles
    let ly = 296;
    journey.leadership.roles.forEach((r) => {
      ctx.fillStyle = INK;
      ctx.font = `600 40px ${SERIF}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(r.title[lang], 105, ly);

      const org = typeof r.org === 'string' ? r.org : r.org[lang];
      ctx.fillStyle = PINE;
      ctx.font = `600 26px ${SANS}`;
      ctx.fillText(`${org}  ·  ${r.period[lang]}`, 105, ly + 48);

      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 28px ${SANS}`;
      const nextY = drawWrappedText(ctx, r.summary[lang], 105, ly + 86, splitX - 150, 38, 3);

      if (r.projectId) {
        p.hotspots.push(
          drawInkButton(
            ctx,
            w,
            h,
            105,
            nextY + 4,
            300,
            52,
            `${ui.projects.related[lang]} →`,
            'outline',
            `lead-proj-${r.projectId}`,
            { kind: 'openProject', projectId: r.projectId },
            hoveredId,
          ),
        );
        ly = nextY + 72;
      } else {
        ly = nextY + 28;
      }
    });

    // Right column: 4 Awards with vermilion year seals
    let ay = 296;
    const rx = splitX + 54;
    journey.leadership.awards.forEach((a) => {
      ctx.fillStyle = VERMILION;
      ctx.font = `600 26px ${SANS}`;
      ctx.fillText(a.year, rx, ay);

      ctx.fillStyle = INK;
      ctx.font = `600 42px ${SERIF}`;
      ctx.fillText(a.title[lang], rx, ay + 34);

      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 29px ${SANS}`;
      ay = drawWrappedText(ctx, a.detail[lang], rx, ay + 88, w - rx - 105, 40, 3) + 48;
    });

    p.texture.needsUpdate = true;
  }

  function redrawTimetable(lang: Lang) {
    const p = timetableBoard;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'washi', 606);
    p.hotspots = [];

    ctx.fillStyle = VERMILION;
    ctx.font = `600 30px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? '19:45 · TWILIGHT RIDGE TIMETABLE' : '19:45 · JADWAL PUNCAK SENJA', 105, 92);

    ctx.fillStyle = INK;
    ctx.font = `500 92px ${SERIF}`;
    ctx.fillText(journey.skillsAndEducation.heading[lang], 102, 144);

    // Education featured band
    const ed = journey.skillsAndEducation.education;
    ctx.fillStyle = 'rgba(27, 71, 52, 0.09)';
    ctx.fillRect(105, 274, w - 210, 224);
    ctx.strokeStyle = 'rgba(27, 71, 52, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(105, 274, w - 210, 224);

    ctx.fillStyle = INK;
    ctx.font = `600 48px ${SERIF}`;
    ctx.fillText(ed.degree[lang], 140, 304);

    ctx.fillStyle = PINE;
    ctx.font = `600 32px ${SANS}`;
    ctx.fillText(`${ed.school}   ·   ${ed.period[lang]}`, 140, 368);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 29px ${SANS}`;
    drawWrappedText(ctx, ed.coursework[lang], 140, 418, w - 280, 38, 2);

    // Ruled railway timetable schedule for the 4 Skill groups
    let sy = 556;
    journey.skillsAndEducation.groups.forEach((g, idx) => {
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(15,25,36,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(105, sy - 22);
        ctx.lineTo(w - 105, sy - 22);
        ctx.stroke();
      }
      ctx.fillStyle = VERMILION;
      ctx.font = `600 32px ${SANS}`;
      ctx.fillText(g.label[lang], 105, sy + 4);

      ctx.fillStyle = INK;
      ctx.font = `500 35px ${SANS}`;
      const itemsText = typeof g.items === 'string' ? g.items : g.items[lang];
      const nextY = drawWrappedText(ctx, itemsText, 505, sy, w - 610, 48, 3);
      sy = Math.max(sy + 128, nextY + 38);
    });

    p.texture.needsUpdate = true;
  }

  function redrawTerminal(lang: Lang, copiedEmail: boolean, hoveredId: string | null) {
    const p = terminalBoard;
    const ctx = p.canvas.getContext('2d')!;
    const { width: w, height: h } = p;
    drawPaperGround(ctx, w, h, 'washi', 707);
    p.hotspots = [];

    // Classic Japanese Eki-meihyo station header band
    ctx.fillStyle = PINE;
    ctx.fillRect(72, 72, w - 144, 96);
    ctx.fillStyle = '#faf5eb';
    ctx.font = `600 32px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      lang === 'en' ? '21:00 · SEASIDE TERMINAL STATION' : '21:00 · STASIUN AKHIR PESISIR',
      112,
      120,
    );
    ctx.textAlign = 'right';
    ctx.fillText(profile.location[lang], w - 112, 120);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = INK;
    ctx.font = `500 104px ${SERIF}`;
    ctx.fillText(journey.contact.heading[lang], 108, 212);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 40px ${SANS}`;
    drawWrappedText(ctx, journey.contact.note[lang], 108, 342, w - 216, 56, 3);

    // Email line + Copy stamp
    ctx.strokeStyle = 'rgba(22,34,48,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(108, 518);
    ctx.lineTo(w - 108, 518);
    ctx.stroke();

    const emailHover = hoveredId === 'term-email';
    ctx.fillStyle = emailHover ? VERMILION : INK;
    ctx.font = `600 54px ${SERIF}`;
    ctx.fillText(profile.contact.email, 108, 564);
    ctx.strokeStyle = emailHover ? VERMILION : 'rgba(194,70,43,0.45)';
    ctx.lineWidth = 3;
    const emailW = ctx.measureText(profile.contact.email).width;
    ctx.beginPath();
    ctx.moveTo(108, 630);
    ctx.lineTo(108 + emailW, 630);
    ctx.stroke();

    p.hotspots.push({
      id: 'term-email',
      label: profile.contact.email,
      u0: 108 / w,
      v0: 552 / h,
      u1: (108 + emailW + 16) / w,
      v1: 644 / h,
      action: { kind: 'mailto', email: profile.contact.email },
    });

    p.hotspots.push(
      drawInkButton(
        ctx,
        w,
        h,
        w - 430,
        556,
        320,
        82,
        copiedEmail ? `${ui.contact.copied[lang]} ✓` : ui.contact.copy[lang],
        'outline',
        'term-copy',
        { kind: 'copyEmail' },
        hoveredId,
      ),
    );

    ctx.strokeStyle = 'rgba(22,34,48,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(108, 690);
    ctx.lineTo(w - 108, 690);
    ctx.stroke();

    // Primary tactile stamp buttons: Download CV, GitHub, LinkedIn, Ride Again
    p.hotspots.push(
      drawInkButton(
        ctx,
        w,
        h,
        108,
        754,
        390,
        96,
        `${ui.contact.cv[lang]} ↓`,
        'primary',
        'term-cv',
        { kind: 'downloadCv', href: profile.contact.cv },
        hoveredId,
      ),
      drawInkButton(
        ctx,
        w,
        h,
        530,
        754,
        290,
        96,
        `${ui.contact.github[lang]} ↗`,
        'outline',
        'term-gh',
        { kind: 'external', href: profile.contact.github },
        hoveredId,
      ),
      drawInkButton(
        ctx,
        w,
        h,
        852,
        754,
        310,
        96,
        `${ui.contact.linkedin[lang]} ↗`,
        'outline',
        'term-li',
        { kind: 'external', href: profile.contact.linkedin },
        hoveredId,
      ),
      drawInkButton(
        ctx,
        w,
        h,
        108,
        920,
        340,
        80,
        `${ui.contact.backToTop[lang]} ↑`,
        'tab-idle',
        'term-top',
        { kind: 'jump', stopIndex: 0 },
        hoveredId,
      ),
    );

    p.texture.needsUpdate = true;
  }

  const plateMap: Record<PlateKey, PrintedPlate> = {
    departureSign,
    aboutBoard,
    carriagePlaque,
    projectsBoard,
    villageBoard,
    timetableBoard,
    terminalBoard,
  };

  function getPlate(key: PlateKey): PrintedPlate {
    return plateMap[key];
  }

  function redrawPlate(key: PlateKey | 'nakazuri', opts: RedrawOpts) {
    switch (key) {
      case 'departureSign':
        redrawDeparture(opts.lang, opts.hoveredId);
        break;
      case 'aboutBoard':
        redrawAbout(opts.lang);
        break;
      case 'nakazuri':
        redrawNakazuri(opts.lang, opts.selectedRoleIdx);
        break;
      case 'carriagePlaque':
        redrawCarriagePlaque(opts.lang, opts.selectedRoleIdx, opts.hoveredId);
        break;
      case 'projectsBoard':
        redrawProjects(opts.lang, opts.activeGroup, opts.hoveredId);
        break;
      case 'villageBoard':
        redrawVillage(opts.lang, opts.hoveredId);
        break;
      case 'timetableBoard':
        redrawTimetable(opts.lang);
        break;
      case 'terminalBoard':
        redrawTerminal(opts.lang, opts.copiedEmail, opts.hoveredId);
        break;
    }
  }

  function redrawAll(opts: RedrawOpts) {
    redrawDeparture(opts.lang, opts.hoveredId);
    redrawAbout(opts.lang);
    redrawNakazuri(opts.lang, opts.selectedRoleIdx);
    redrawCarriagePlaque(opts.lang, opts.selectedRoleIdx, opts.hoveredId);
    redrawProjects(opts.lang, opts.activeGroup, opts.hoveredId);
    redrawVillage(opts.lang, opts.hoveredId);
    redrawTimetable(opts.lang);
    redrawTerminal(opts.lang, opts.copiedEmail, opts.hoveredId);
  }

  return {
    departureSign,
    aboutBoard,
    nakazuri,
    carriagePlaque,
    projectsBoard,
    villageBoard,
    timetableBoard,
    terminalBoard,
    getPlate,
    redrawPlate,
    redrawAll,
    dispose: () => {
      departureSign.texture.dispose();
      aboutBoard.texture.dispose();
      nakazuri.forEach((n) => n.texture.dispose());
      carriagePlaque.texture.dispose();
      projectsBoard.texture.dispose();
      villageBoard.texture.dispose();
      timetableBoard.texture.dispose();
      terminalBoard.texture.dispose();
    },
  };
}
