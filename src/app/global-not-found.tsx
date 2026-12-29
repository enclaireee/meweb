import type { Metadata } from 'next';
import Link from 'next/link';
import { profile, ui } from '@/content';
import { fontVars } from './fonts';
import './globals.css';

const nf = ui.notFound;

export const metadata: Metadata = {
  title: `${nf.title.en} — ${profile.name}`,
  description: nf.body.en,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVars}>
      <body className="min-h-svh bg-[#111e2e] text-[#f4ecdc]">
        <main className="mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-6 py-16 sm:px-8">
          <p className="font-display tabular-nums text-5xl font-bold text-[#f0b36a]/75">
            404
          </p>
          <h1 className="font-display mt-3 text-4xl font-bold leading-tight tracking-[-0.025em] text-[#f4ecdc] sm:text-5xl">
            {nf.title.en}
          </h1>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#cad6e2]">
            {nf.body.en}
          </p>
          <p lang="id" className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#a4b7c9]">
            {nf.title.id}. {nf.body.id}
          </p>
          <nav
            aria-label="Return home"
            className="mt-9 flex flex-wrap items-center gap-7 border-t border-[#f4ecdc]/18 pt-6"
          >
            <Link
              href="/en"
              className="inline-flex min-h-11 items-center border-b-2 border-[#f0b36a] pb-0.5 text-sm font-bold text-[#f0b36a] transition-colors hover:text-[#fbd093]"
            >
              {nf.home.en} →
            </Link>
            <Link
              href="/id"
              lang="id"
              className="inline-flex min-h-11 items-center border-b border-[#f4ecdc]/40 pb-0.5 text-sm font-semibold text-[#f4ecdc] transition-colors hover:border-[#f0b36a] hover:text-[#f0b36a]"
            >
              {nf.home.id} →
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
