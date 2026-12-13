// Shoot every main beat near its first rest, plus the projects lane and the 404. node rests.mjs <outDir> [sizes] [langs] [rm]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs/promises';
import path from 'node:path';
const OUT = process.argv[2];
const sizes = (process.argv[3] ?? '1280x800,768x1024,375x812').split(',').map((s) => s.split('x').map(Number));
const langs = (process.argv[4] ?? 'en,id').split(',');
const RM = process.argv[5] === '1';
const LEN = [1.5, 1.4, 2, 1.9, 1.8, 1.9, 1.9, 2.2, 2.3, 1.6];
const starts = LEN.reduce((a, l, i) => (a.push(i ? a[i - 1] + LEN[i - 1] : 0), a), []);
const browser = await chromium.launch();
const report = {};
for (const [w, h] of sizes) for (const lang of langs) {
  const key = `${lang}-${w}x${h}${RM ? '-rm' : ''}`;
  const dir = path.join(OUT, key);
  await fs.mkdir(dir, { recursive: true });
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, reducedMotion: RM ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text().slice(0, 200)}`));
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e).slice(0, 200)}`));
  await page.goto(`http://localhost:3000/${lang}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3200);
  const unit = await page.evaluate(() => innerHeight);
  const over = [];
  for (let i = 0; i < LEN.length; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((starts[i] + LEN[i] * 0.33) * unit));
    await page.waitForTimeout(1600);
    const hs = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (hs > 0) over.push(`b${i}:${hs}`);
    await page.screenshot({ path: path.join(dir, `b${i}.png`) });
  }
  // Projects lane via the nav button
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const btn = page.locator('nav.world-nav button').first();
  await btn.click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(dir, `lane.png`) });
  // hover/focus a sheet number to show the tooltip
  await page.keyboard.press('Tab');
  await ctx.close();
  report[key] = { over, errors };
}
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const r = await page.goto('http://localhost:3000/en/nope');
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(OUT, '404-1280.png') });
await ctx.close();
const ctx2 = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
const p2 = await ctx2.newPage();
await p2.goto('http://localhost:3000/en/nope');
await p2.waitForTimeout(800);
await p2.screenshot({ path: path.join(OUT, '404-375.png') });
report['404'] = r.status();
await browser.close();
console.log(JSON.stringify(report, null, 1));
