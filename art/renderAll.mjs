/**
 * Pure-Code 2x HiDPI Skia Batch Renderer (`node art/renderAll.mjs`).
 *
 * Uses zero external npm dependencies: spins up `/usr/bin/google-chrome` over
 * native Node WebSocket CDP, executes `art/lib/paperEngine.mjs` + all 3 scene
 * generator suites at 2x supersampled resolution (`dpr = 2`), Lanczos-downsamples
 * and encodes crisp WebP rasters into `public/art/`, and stamps `.webp.json`
 * provenance metadata for every generated asset.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { PAPER_ENGINE_CLIENT_SOURCE } from './lib/paperEngine.mjs';
import { SKY_AND_PORTALS_CLIENT_SOURCE } from './generators/skyAndPortals.mjs';
import { LANDSCAPES_CLIENT_SOURCE } from './generators/landscapes.mjs';
import { PROJECT_DIORAMAS_CLIENT_SOURCE } from './generators/projectDioramas.mjs';
import { HEADER_CRAFTS_CLIENT_SOURCE } from './generators/headerCrafts.mjs';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'art');
const TMP_DIR = '/tmp/meweb_pure_code_art';
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

// Optional filter: `node art/renderAll.mjs proj-nest-ui-2026 layer-mountains`
const FILTER = new Set(process.argv.slice(2));

const htmlContent = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;}</style></head>
<body>
<script>
const REGISTRY = {};
${PAPER_ENGINE_CLIENT_SOURCE}
${SKY_AND_PORTALS_CLIENT_SOURCE}
${LANDSCAPES_CLIENT_SOURCE}
${PROJECT_DIORAMAS_CLIENT_SOURCE}
${HEADER_CRAFTS_CLIENT_SOURCE}

window.__ART_LIST__ = () => Object.entries(REGISTRY).map(([name, spec]) => ({
  name,
  width: spec.width,
  height: spec.height,
  transparent: Boolean(spec.transparent),
  prompt: spec.prompt,
}));

window.__RENDER_ART__ = (name, scale = 2) => {
  const spec = REGISTRY[name];
  if (!spec) throw new Error('Unknown art asset: ' + name);
  const c = document.createElement('canvas');
  c.width = spec.width * scale;
  c.height = spec.height * scale;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.save();
  ctx.scale(scale, scale);
  spec.draw(ctx, spec.width, spec.height);
  ctx.restore();
  return c.toDataURL('image/png');
};
</script>
</body>
</html>`;

const htmlPath = path.join(TMP_DIR, 'renderer.html');
fs.writeFileSync(htmlPath, htmlContent, 'utf8');

const PORT = 9244;
const chrome = spawn(
  '/usr/bin/google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${PORT}`,
    '--window-size=1600,1200',
    `file://${htmlPath}`,
  ],
  { stdio: 'ignore' },
);

async function waitForWs() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Wait for Chrome CDP socket
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for headless Chrome CDP');
}

function createCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const msgId = ++id;
          return new Promise((res, rej) => {
            pending.set(msgId, { res, rej });
            ws.send(JSON.stringify({ id: msgId, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    });
    ws.addEventListener('message', (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        const { res, rej } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) rej(new Error(data.error.message));
        else res(data.result);
      }
    });
    ws.addEventListener('error', reject);
  });
}

async function main() {
  try {
    const wsUrl = await waitForWs();
    const cdp = await createCdp(wsUrl);
    await cdp.send('Runtime.enable');

    const listEval = await cdp.send('Runtime.evaluate', {
      expression: 'JSON.stringify(window.__ART_LIST__())',
      returnByValue: true,
    });
    const assets = JSON.parse(listEval.result.value);
    const targets = FILTER.size > 0 ? assets.filter((a) => FILTER.has(a.name)) : assets;

    console.log(`Rendering ${targets.length} pure-code 300gsm cut-paper assets at 2x HiDPI...`);
    const manifest = [];

    for (const item of targets) {
      const evalRes = await cdp.send('Runtime.evaluate', {
        expression: `window.__RENDER_ART__(${JSON.stringify(item.name)}, 2)`,
        returnByValue: true,
      });
      if (evalRes.exceptionDetails) {
        throw new Error(`Render failed for ${item.name}: ${JSON.stringify(evalRes.exceptionDetails)}`);
      }
      const dataUrl = evalRes.result.value;
      const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      const pngPath = path.join(TMP_DIR, `${item.name}.png`);
      fs.writeFileSync(pngPath, Buffer.from(b64, 'base64'));
      manifest.push({
        name: item.name,
        pngPath,
        outPath: path.join(OUT_DIR, `${item.name}.webp`),
        width: item.width,
        height: item.height,
        transparent: item.transparent,
        prompt: item.prompt,
      });
    }

    cdp.close();

    // Lanczos-downsample 2x HiDPI PNGs -> crisp high-craft WebP via Pillow + stamp provenance
    const pyScript = `
import json, sys
from PIL import Image
from datetime import datetime, timezone

items = json.load(sys.stdin)
now = datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')

for it in items:
    im = Image.open(it['pngPath'])
    if it['transparent']:
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    im = im.resize((it['width'], it['height']), Image.Resampling.LANCZOS)
    im.save(it['outPath'], 'WEBP', quality=92, method=6)
    sidecar = {
        'prompt': it['prompt'],
        'generator': 'pure-code-skia-paper-engine-v1',
        'createdAt': now,
    }
    with open(it['outPath'] + '.json', 'w') as f:
        json.dump(sidecar, f, indent=2)
    print(f"  OK {it['name']}.webp ({it['width']}x{it['height']} {'RGBA' if it['transparent'] else 'RGB'})")
`;
    execFileSync('python3', ['-c', pyScript], {
      input: JSON.stringify(manifest),
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    console.log('All pure-code cut-paper rasters rendered and encoded cleanly.');
  } finally {
    chrome.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
