'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { projects, ui, type Lang, type Project } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExternalIcon } from './Icons';

type ProjectDrawerProps = {
  project: Project | null;
  lang: Lang;
  onClose: () => void;
  onSelect: (project: Project) => void;
};

export function ProjectDrawer({ project, lang, onClose, onSelect }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const idx = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(idx - 1 + projects.length) % projects.length]!;
  const next = projects[(idx + 1) % projects.length]!;

  const fullTitle = project.title[lang];
  const colonIdx = fullTitle.indexOf(': ');
  const mainTitle = colonIdx > 0 ? fullTitle.slice(0, colonIdx) : fullTitle;
  const subTitle = colonIdx > 0 ? fullTitle.slice(colonIdx + 2) : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-sheet-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Warm twilight backdrop keeping the 3D paper diorama alive beside the folio */}
      <button
        type="button"
        aria-label={ui.projects.close[lang]}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[#111926]/50 transition-opacity"
      />

      {/* Tactile unfolding 300gsm archival cotton-paper folio */}
      <aside className="paper-folio relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l-2 border-[#6b472d]/30 bg-[#f7f1e3] text-[#162230] shadow-[-18px_0_48px_rgba(12,18,28,0.34)]">
        {/* Archival folio spine rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3.5 w-px bg-[#c2462b]/18"
        />

        {/* Top archival stamp bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#162230]/14 bg-[#f7f1e3]/95 px-7 py-4 sm:px-9">
          <div className="flex items-center gap-2.5">
            <span className="inline-block rounded-sm border border-[#c2462b]/50 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#c2462b] uppercase">
              {ui.projects.groups[project.group][lang]}
            </span>
            <span className="text-xs font-medium tabular-nums text-[#6d6456]">
              Folio 0{idx + 1} / 0{projects.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.projects.close[lang]}
            className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border border-[#162230]/16 text-[#162230] transition-colors hover:border-[#c2462b] hover:text-[#c2462b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Archival paper sheet body */}
        <div className="flex flex-1 flex-col gap-7 px-7 py-7 sm:px-9 sm:py-9">
          <header>
            <h2
              id="project-sheet-title"
              className="font-editorial text-3xl font-medium tracking-tight text-[#162230] sm:text-[2.35rem] sm:leading-[1.08]"
            >
              {mainTitle}
            </h2>
            {subTitle && (
              <p className="mt-2 text-base font-medium text-[#24523e]">{subTitle}</p>
            )}
            <p className="mt-4 max-w-[65ch] text-[0.98rem] leading-relaxed text-[#2c3846]">
              {project.summary[lang]}
            </p>
          </header>

          {/* Role & period metadata ruled ledger */}
          <dl className="grid grid-cols-2 gap-4 border-y border-[#162230]/16 py-4 text-sm">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-[#6d6456] uppercase">
                {ui.projects.role[lang]}
              </dt>
              <dd className="mt-1 font-medium text-[#162230]">{project.role[lang]}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-[#6d6456] uppercase">
                {ui.projects.period[lang]}
              </dt>
              <dd className="mt-1 font-medium tabular-nums text-[#162230]">
                {project.period[lang]}
              </dd>
            </div>
          </dl>

          {/* Highlights */}
          {project.facts.length > 0 && (
            <section>
              <h3 className="font-editorial text-xl font-medium text-[#162230]">
                {ui.projects.highlights[lang]}
              </h3>
              <ul className="mt-3.5 flex flex-col gap-3 text-[0.95rem] leading-relaxed text-[#2c3846]">
                {project.facts.map((f, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-[#c2462b]"
                    />
                    <span>{f[lang]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Stack stamps */}
          {project.tags.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#6d6456] uppercase">
                {ui.projects.stack[lang]}
              </h3>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-sm border border-[#162230]/18 bg-[#efe7d4] px-2.5 py-1 text-xs font-medium text-[#162230]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Media plates */}
          {project.media.length > 0 && (
            <div className="grid gap-4">
              {project.media.map((m) => (
                <figure
                  key={m.src}
                  className="overflow-hidden rounded-sm border border-[#162230]/16 bg-[#efe7d4] p-1.5"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={m.src}
                      alt={m.alt[lang]}
                      fill
                      sizes="(min-width: 640px) 520px, 100vw"
                      className="object-cover"
                    />
                  </div>
                </figure>
              ))}
            </div>
          )}

          {/* External links */}
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#c2462b] px-5 text-sm font-medium text-[#faf5eb] transition-colors hover:bg-[#162230] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]"
                >
                  <span>{link.label[lang]}</span>
                  <ExternalIcon />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Footer cycling between archival folios */}
        <footer className="mt-auto flex items-center justify-between gap-3 border-t border-[#162230]/14 px-7 py-4 sm:px-9">
          <button
            type="button"
            onClick={() => onSelect(prev)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-sm font-medium text-[#162230] transition-colors hover:bg-[#162230]/8 hover:text-[#c2462b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]"
          >
            <ArrowLeftIcon />
            <span>{ui.projects.prev[lang]}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(next)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-sm font-medium text-[#162230] transition-colors hover:bg-[#162230]/8 hover:text-[#c2462b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]"
          >
            <span>{ui.projects.next[lang]}</span>
            <ArrowRightIcon />
          </button>
        </footer>
      </aside>
    </div>
  );
}
