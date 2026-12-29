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
      <body className="min-h-svh bg-gradient-to-b from-[#0a1326] via-[#15294a] to-[#1e3552] text-[#f8f2e7]">
        <main className="mx-auto flex min-h-svh max-w-xl flex-col justify-center px-6 py-20">
          <p className="text-sm tabular-nums text-[#f4be66]">404</p>
          <h1 className="font-editorial mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
            {nf.title.en}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#e6dfd2]">
            {nf.body.en}
          </p>
          <p lang="id" className="mt-2 text-sm leading-relaxed text-[#c6cedd]">
            {nf.title.id}. {nf.body.id}
          </p>
          <nav aria-label="Return home" className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/en"
              className="inline-flex min-h-11 items-center rounded-full bg-[#f8f2e7] px-5 text-sm font-medium text-[#132230] transition-colors hover:bg-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
            >
              {nf.home.en}
            </Link>
            <Link
              href="/id"
              lang="id"
              className="inline-flex min-h-11 items-center rounded-full border border-[#f8f2e7]/35 px-5 text-sm font-medium text-[#f8f2e7] transition-colors hover:border-[#f4be66] hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
            >
              {nf.home.id}
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
