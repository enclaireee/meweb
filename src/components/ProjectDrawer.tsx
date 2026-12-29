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
      {/* Calm twilight scrim keeping the sunset sea alive behind */}
      <button
        type="button"
        aria-label={ui.projects.close[lang]}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[#0a1222]/45 transition-opacity"
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-[#faf5eb] text-[#142230] shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#142230]/12 bg-[#faf5eb]/95 px-6 py-4 sm:px-8">
          <span className="text-xs font-medium tabular-nums text-[#4f5d6b]">
            {ui.projects.groups[project.group][lang]} · {idx + 1} / {projects.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.projects.close[lang]}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-[#142230] transition-colors hover:bg-[#142230]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85538]"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content body */}
        <div className="flex flex-1 flex-col gap-7 px-6 py-7 sm:px-8 sm:py-9">
          <header>
            <h2
              id="project-sheet-title"
              className="font-editorial text-3xl font-medium tracking-tight text-[#142230] sm:text-4xl"
            >
              {mainTitle}
            </h2>
            {subTitle && (
              <p className="mt-1.5 text-base font-medium text-[#4a5866]">
                {subTitle}
              </p>
            )}
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#243444]">
              {project.summary[lang]}
            </p>
          </header>

          {/* Role & period metadata */}
          <dl className="grid grid-cols-2 gap-4 border-y border-[#142230]/12 py-4 text-sm">
            <div>
              <dt className="text-[#566573]">{ui.projects.role[lang]}</dt>
              <dd className="mt-0.5 font-medium text-[#142230]">{project.role[lang]}</dd>
            </div>
            <div>
              <dt className="text-[#566573]">{ui.projects.period[lang]}</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[#142230]">{project.period[lang]}</dd>
            </div>
          </dl>

          {/* Highlights */}
          {project.facts.length > 0 && (
            <section>
              <h3 className="font-editorial text-lg font-medium text-[#142230]">
                {ui.projects.highlights[lang]}
              </h3>
              <ul className="mt-3 flex flex-col gap-3 text-[0.95rem] leading-relaxed text-[#243444]">
                {project.facts.map((f, i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[#c85538]" />
                    <span>{f[lang]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Stack */}
          {project.tags.length > 0 && (
            <section>
              <h3 className="text-sm font-medium text-[#566573]">{ui.projects.stack[lang]}</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-[#142230]/15 bg-[#142230]/[0.04] px-3 py-1 text-xs font-medium text-[#142230]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Media (rendered cleanly when supplied) */}
          {project.media.length > 0 && (
            <div className="grid gap-4">
              {project.media.map((m) => (
                <figure key={m.src} className="overflow-hidden rounded-lg border border-[#142230]/12">
                  <div className="relative aspect-[16/10] w-full">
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

          {/* External links (rendered cleanly when supplied) */}
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#142230] px-5 text-sm font-medium text-[#faf5eb] transition-colors hover:bg-[#c85538] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85538]"
                >
                  <span>{link.label[lang]}</span>
                  <ExternalIcon />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Footer cycling between projects */}
        <footer className="mt-auto flex items-center justify-between gap-3 border-t border-[#142230]/12 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => onSelect(prev)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium text-[#142230] transition-colors hover:bg-[#142230]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85538]"
          >
            <ArrowLeftIcon />
            <span>{ui.projects.prev[lang]}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(next)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium text-[#142230] transition-colors hover:bg-[#142230]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c85538]"
          >
            <span>{ui.projects.next[lang]}</span>
            <ArrowRightIcon />
          </button>
        </footer>
      </aside>
    </div>
  );
}
