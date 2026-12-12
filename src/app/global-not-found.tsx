import type { Metadata } from 'next';
import Link from 'next/link';
import { profile } from '@/content';
import manifest from '../../public/art/b0-outside/manifest.json';
import { fontVars } from './fonts';
import './globals.css';

// Any URL the app does not serve (it has no shared root layout: every page lives under /[lang]).
// The b0 night mountain as a still, with a paper note in both languages. Static: no engine, no motion.
export const metadata: Metadata = {
  title: `Off the map | ${profile.name}`,
  description: 'This page is not on the mountain.',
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
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2a2118]/60 px-5 text-label font-semibold tracking-[0.2em] uppercase transition-colors hover:bg-[#2a2118]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a380d]';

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

        <main className="relative flex min-h-svh items-center px-[6vw] py-16">
          <div className="paper-card flex w-[min(30rem,88vw)] flex-col gap-4 !p-[clamp(1.4rem,4vw,2.4rem)]">
            <p className="text-label font-semibold tracking-[0.3em] uppercase opacity-60">404 · Off the map</p>
            <h1 className="font-display text-[clamp(2.2rem,1.4rem+3vw,3.4rem)] leading-[1.02] font-semibold text-balance">
              This path isn&rsquo;t on the mountain.
            </h1>
            <p className="font-display text-lead leading-snug">The page you followed doesn&rsquo;t exist, or it has moved.</p>
            <p lang="id" className="font-display text-body leading-snug italic opacity-75">
              Jalan ini tidak ada di gunung. Halamannya tidak ada, atau sudah pindah.
            </p>
            <nav aria-label="Back" className="flex flex-wrap gap-3 pt-2">
              <Link href="/en" className={link}>← Back to the mountain</Link>
              <Link href="/id" lang="id" className={link}>Kembali ke gunung</Link>
            </nav>
          </div>
        </main>
      </body>
    </html>
  );
}
