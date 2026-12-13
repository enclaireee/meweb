// Pilot check: b0 and the b2 signature phases. node pilot.mjs <outDir> [sizes=1280x800,768x1024,375x812] [langs=en,id] [rm=0|1] [dsf=1]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = process.argv[2];
const sizes = (process.argv[3] ?? '1280x800,768x1024,375x812').split(',').map((s) => s.split('x').map(Number));
const langs = (process.argv[4] ?? 'en,id').split(',');
const RM = process.argv[5] === '1';
const DSF = Number(process.argv[6] ?? 1);
const B2 = 2.9; // b2 start, screens
const shots = [
  ['b0', 0], ['b2-gates', B2 + 0.0], ['b2-cut', B2 + 2 * 0.17], ['b2-lift', B2 + 2 * 0.3], ['b2-open', B2 + 2 * 0.4],
  ['b2-light', B2 + 2 * 0.5], ['b2-lit', B2 + 2 * 0.6], ['b2-drop', B2 + 2 * 0.8],
];
const browser = await chromium.launch();
for (const [w, h] of sizes) for (const lang of langs) {
  const dir = path.join(OUT, `${lang}-${w}x${h}${RM ? '-rm' : ''}`);
  await fs.mkdir(dir, { recursive: true });
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: DSF, hasTouch: true, isMobile: phone, reducedMotion: RM ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text().slice(0, 200)}`));
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e).slice(0, 200)}`));
  await page.goto(`http://localhost:3000/${lang}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3200);
  const unit = await page.evaluate(() => innerHeight);
  const over = [];
  // Hold a finger down so the engine does not settle onto a rest point: the phases between rests are what we check.
  await page.evaluate(() => dispatchEvent(new TouchEvent('touchstart', { touches: [new Touch({ identifier: 1, target: document.body, clientX: 1, clientY: 1 })] })));
  for (const [label, s] of shots) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(s * unit));
    await page.waitForTimeout(700);
    await page.evaluate(() => new Promise((done) => {
      const read = () => [...document.querySelectorAll('[data-comp]:not([data-off])')].map((e) => e.style.getPropertyValue('--t')).join('|');
      let last = read(), same = 0, n = 0;
      const tick = () => { const v = read(); same = v === last ? same + 1 : 0; last = v; if (same >= 10 || ++n > 240) done(); else requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }));
    await page.waitForTimeout(300);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (ov > 0) over.push(`${label}:${ov}`);
    await page.screenshot({ path: path.join(dir, `${label}.png`) });
  }
  console.log(dir, 'unit', unit, 'hscroll', JSON.stringify(over), 'console', JSON.stringify([...new Set(errors)]));
  await ctx.close();
}
await browser.close();
