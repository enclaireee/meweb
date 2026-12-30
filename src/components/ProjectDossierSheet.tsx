'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { ui, type Lang, type Project } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExternalIcon } from './Icons';
import { ORDERED_PROJECTS, PROJECT_ART } from './WorkDioramaStage';

/**
 * Unfolding archival cotton-paper Project Dossier sheet.
 * Accessible dialog with Escape-to-close, Prev/Next keyboard navigation, high-res
 * recessed shadowbox plate, and full verified EN/ID breakdown with zero pill-box clutter.
 */
export function ProjectDossierSheet({
  lang,
  project,
  onClose,
  onNavigate,
}: {
  lang: Lang;
  project: Project | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        const idx = ORDERED_PROJECTS.findIndex((p) => p.id === project.id);
        const next = ORDERED_PROJECTS[(idx + 1) % ORDERED_PROJECTS.length];
        if (next) onNavigate(next.id);
      } else if (e.key === 'ArrowLeft') {
        const idx = ORDERED_PROJECTS.findIndex((p) => p.id === project.id);
        const prev =
          ORDERED_PROJECTS[(idx - 1 + ORDERED_PROJECTS.length) % ORDERED_PROJECTS.length];
        if (prev) onNavigate(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  const idx = Math.max(
    0,
    ORDERED_PROJECTS.findIndex((p) => p.id === project.id),
  );
  const prevProject =
    ORDERED_PROJECTS[(idx - 1 + ORDERED_PROJECTS.length) % ORDERED_PROJECTS.length] ?? project;
  const nextProject =
    ORDERED_PROJECTS[(idx + 1) % ORDERED_PROJECTS.length] ?? project;
  const art = PROJECT_ART[project.id] ?? '/art/proj-nest-ui-2026.webp';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      className="paper-dossier-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0d1820]/80 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="paper-surface-cream paper-dossier-unfold relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden border border-[#6a5741]">
        {/* Quiet archival header strip */}
        <div className="flex items-center justify-between gap-3 border-b border-[#12212b]/15 px-5 py-3.5 sm:px-8">
          <div className="tabular-nums flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.04em] text-[#3d4f58]">
            <span className="text-[#8c5220]">
              {ui.projects.groups[project.group][lang]}
            </span>
            <span aria-hidden>·</span>
            <span>{project.period[lang]}</span>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={ui.projects.close[lang]}
            className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#12212b] transition-colors hover:text-[#8c5220]"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        {/* Scrollable archival cotton monograph body */}
        <div key={project.id} className="paper-copy-settle overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <div className="shadowbox-mat relative mx-auto max-w-xl p-2.5 sm:p-3">
            <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
            <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
            <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
            <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]/80" />
            <div className="shadowbox-window aspect-[10/7] w-full overflow-hidden">
              <Image
                src={art}
                alt={project.title[lang]}
                width={800}
                height={560}
                unoptimized
                className="shadowbox-plate-enter h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-7">
            <h2
              id="dossier-title"
              className="font-display text-2xl font-bold leading-tight text-[#12212b] sm:text-3xl"
            >
              {project.title[lang]}
            </h2>

            <p className="mt-2 text-sm font-semibold text-[#5a4632]">
              {ui.projects.role[lang]}: <span className="text-[#12212b]">{project.role[lang]}</span>
            </p>

            <p className="mt-4 max-w-[66ch] text-base leading-[1.7] text-[#1e3039]">
              {project.summary[lang]}
            </p>

            {project.facts.length > 0 && (
              <div className="mt-7 border-t border-[#12212b]/14 pt-6">
                <h3 className="font-display text-sm font-bold tracking-[0.03em] text-[#3d4f58]">
                  {ui.projects.highlights[lang]}
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {project.facts.map((fact, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-[15px] leading-relaxed text-[#1e3039]"
                    >
                      <span
                        aria-hidden
                        className="mt-2.5 size-1 shrink-0 rounded-full bg-[#8c5220]"
                      />
                      <span>{fact[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.tags.length > 0 && (
              <div className="mt-7 border-t border-[#12212b]/14 pt-5">
                <h3 className="font-display text-sm font-bold tracking-[0.03em] text-[#3d4f58]">
                  {ui.projects.stack[lang]}
                </h3>
                <p className="mt-2 text-[15px] font-medium leading-relaxed text-[#1e3039]">
                  {project.tags.join(' · ')}
                </p>
              </div>
            )}

            {project.links.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-[#12212b]/14 pt-5">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 border-b-2 border-[#8c5220] pb-0.5 text-sm font-bold text-[#12212b] transition-colors hover:text-[#8c5220]"
                  >
                    <span>{link.label[lang]}</span>
                    <ExternalIcon />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Minimal Prev / Next navigation footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#12212b]/15 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate(prevProject.id)}
            className="inline-flex min-h-10 items-center gap-2 text-xs font-bold text-[#12212b] transition-colors hover:text-[#8c5220] sm:text-sm"
          >
            <ArrowLeftIcon className="size-4" />
            <span>{ui.projects.prev[lang]}</span>
          </button>

          <span className="tabular-nums text-xs font-semibold text-[#485a63]">
            {idx + 1} / {ORDERED_PROJECTS.length}
          </span>

          <button
            type="button"
            onClick={() => onNavigate(nextProject.id)}
            className="inline-flex min-h-10 items-center gap-2 text-xs font-bold text-[#12212b] transition-colors hover:text-[#8c5220] sm:text-sm"
          >
            <span>{ui.projects.next[lang]}</span>
            <ArrowRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
