import type { Metadata } from 'next';
import Link from 'next/link';
import { profile, ui } from '@/content';
import { Frame } from '@/world/Frame';
import manifest from '../../public/art/b0-outside/manifest.json';
import { fontVars } from './fonts';
import './globals.css';

// Any URL the app does not serve (it has no shared root layout: every page lives under /[lang]).
// "Sheet not found" (Build decisions e): the b0 night mountain as a still inside the drawing-sheet border, with a
// title block in both languages. Static: no engine, no motion.
const nf = ui.notFound;
export const metadata: Metadata = {
  title: `${nf.title.en} | ${profile.name}`,
  description: nf.body.en,
  robots: { index: false },
};

const comp = manifest.compositions.desktop;
const SKIP = new Set(['gate-l', 'gate-r', 'dust']);
const layers = comp.layers.filter((l) => !SKIP.has(l.id));
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
// Cover-fit the 16:9 scene, keeping the lit window (x = 1262) as close to the centre as the edges allow.
const W = 'max(100vw, 177.78vh)';
const FOCUS = 1262 / comp.width;

const link =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-2 px-4 role-nav text-drafting transition-colors hover:bg-drafting/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-datum';

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVars}>
      <body className="min-h-svh overflow-hidden">
        <div aria-hidden className="fixed inset-0 overflow-hidden">
          <div
            className="absolute top-1/2 -translate-y-1/2"
            style={{ width: W, aspectRatio: `${comp.width} / ${comp.height}`, left: `clamp(calc(100vw - ${W}), calc(50vw - ${FOCUS} * ${W}), 0px)` }}
          >
            {layers.map((l) => (
              // eslint-disable-next-line @next/next/no-img-element -- baked art at fixed design rects, no resizing needed
              <img
                key={l.id}
                src={l.src}
                alt=""
                decoding="async"
                className="absolute max-w-none"
                style={{ left: pct(l.x, comp.width), top: pct(l.y, comp.height), width: pct(l.w, comp.width), height: pct(l.h, comp.height) }}
              />
            ))}
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_55%,rgb(4_8_22/0.55),transparent_70%)]" />
        </div>

        <Frame />
        <main className="relative flex min-h-svh items-center px-[calc(var(--sb-x)+6vw)] py-16">
          <div className="w-[min(30rem,100%)] border border-[var(--sb-line)] bg-gr-950/72 text-drafting">
            <p className="role-label flex justify-between gap-4 border-b border-[var(--sb-line)] px-4 py-2 text-gr-300">
              <span>
                {ui.sheet.sheet.en} · <span lang="id">{ui.sheet.sheet.id}</span>
              </span>
              <span className="text-datum tabular-nums">{nf.code.en}</span>
            </p>
            <div className="grid gap-3 px-4 pt-4 pb-5">
              <h1 className="role-head text-balance">{nf.title.en}</h1>
              <p className="role-body text-gr-200">{nf.body.en}</p>
              <p lang="id" className="role-body text-gr-300">
                {nf.title.id}. {nf.body.id}
              </p>
            </div>
            <nav aria-label="Back" className="flex divide-x divide-[var(--sb-line)] border-t border-[var(--sb-line)]">
              <Link href="/en" className={link}>
                ← {nf.link.en}
              </Link>
              <Link href="/id" lang="id" className={link}>
                {nf.link.id}
              </Link>
            </nav>
          </div>
        </main>
      </body>
    </html>
  );
}
