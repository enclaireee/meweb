'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  journey,
  profile,
  projects,
  ui,
  type Lang,
  type Project,
  type RoleEntry,
} from '@/content';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExternalIcon } from '@/components/Icons';

export const PROJECT_ART_MAP: Record<string, string> = {
  'nest-ui-2026': '/art/proj-nest-ui-2026.webp',
  demandx: '/art/proj-demandx.webp',
  'ot-observability-lab': '/art/proj-ot-observability-lab.webp',
  'teater-musikal-akm': '/art/proj-teater-musikal-akm.webp',
  'ime-ftui-website': '/art/proj-ime-ftui-website.webp',
  'adhd-eeg-game': '/art/proj-adhd-eeg-game.webp',
  'komat-unpar-2025': '/art/proj-komat-unpar-2025.webp',
  'solar-lighting-monitor': '/art/proj-solar-lighting-monitor.webp',
};

const SHOWCASE_ORDER = [
  'nest-ui-2026',
  'demandx',
  'ot-observability-lab',
  'teater-musikal-akm',
  'ime-ftui-website',
  'adhd-eeg-game',
  'komat-unpar-2025',
  'solar-lighting-monitor',
];

export const ORDERED_PROJECTS: Project[] = SHOWCASE_ORDER.map(
  (id) => projects.find((p) => p.id === id)!,
).filter(Boolean);

export type FolioPayload =
  | { kind: 'project'; project: Project }
  | { kind: 'experience'; role: RoleEntry; index: number }
  | { kind: 'leadership'; role: RoleEntry; index: number }
  | { kind: 'awards' }
  | { kind: 'about' };

/**
 * Unified Unfolding Archival Cotton Paper Folio Overlay.
 *
 * Opens whenever a visitor inspects any physical scene object across the
 * archipelago (Conservatory project frame, Terrace waystone signpost,
 * Lantern Bridge hanging slip/honor banner, or Cloud Quay field journal).
 * Softly dims the live-drifting sky-island world behind it while preserving
 * Esc/Arrow navigation, mobile touch swipe-down dismiss, and `/[lang]/p/[id]` sync.
 */
export function PaperFolioOverlay({
  lang,
  folio,
  onClose,
  onNavigateProject,
  onOpenProject,
}: {
  lang: Lang;
  folio: FolioPayload | null;
  onClose: () => void;
  onNavigateProject: (id: string) => void;
  onOpenProject: (id: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; active: boolean }>({ y: 0, active: false });

  useEffect(() => {
    if (!folio) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (folio.kind === 'project' && e.key === 'ArrowRight') {
        const idx = ORDERED_PROJECTS.findIndex((p) => p.id === folio.project.id);
        const next = ORDERED_PROJECTS[(idx + 1) % ORDERED_PROJECTS.length];
        if (next) onNavigateProject(next.id);
      } else if (folio.kind === 'project' && e.key === 'ArrowLeft') {
        const idx = ORDERED_PROJECTS.findIndex((p) => p.id === folio.project.id);
        const prev =
          ORDERED_PROJECTS[(idx - 1 + ORDERED_PROJECTS.length) % ORDERED_PROJECTS.length];
        if (prev) onNavigateProject(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [folio, onClose, onNavigateProject]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [folio]);

  if (!folio) return null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    dragStartRef.current = { y: t.clientY, active: true };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    const t = e.touches[0];
    if (!t) return;
    setDragY(Math.max(0, t.clientY - dragStartRef.current.y));
  };

  const handleTouchEnd = () => {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    setIsDragging(false);
    if (dragY > 84) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  // Header metadata line per folio kind
  let metaLine = '';
  if (folio.kind === 'project') {
    metaLine = `${ui.projects.groups[folio.project.group][lang]} · ${folio.project.period[lang]}`;
  } else if (folio.kind === 'experience') {
    metaLine = `${journey.experience.heading[lang]} · ${folio.role.period[lang]}`;
  } else if (folio.kind === 'leadership') {
    metaLine = `${ui.leadership.rolesTab[lang]} · ${folio.role.period[lang]}`;
  } else if (folio.kind === 'awards') {
    metaLine = `${journey.leadership.heading[lang]} · 2025 – 2026`;
  } else {
    metaLine = `${journey.about.heading[lang]} · ${profile.location[lang]}`;
  }

  let prevProject: Project | null = null;
  let nextProject: Project | null = null;
  if (folio.kind === 'project') {
    const idx = Math.max(
      0,
      ORDERED_PROJECTS.findIndex((p) => p.id === folio.project.id),
    );
    prevProject =
      ORDERED_PROJECTS[(idx - 1 + ORDERED_PROJECTS.length) % ORDERED_PROJECTS.length] ?? null;
    nextProject = ORDERED_PROJECTS[(idx + 1) % ORDERED_PROJECTS.length] ?? null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="arch-folio-title"
      className="paper-dossier-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#0b1624]/74 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="paper-surface-cream paper-dossier-unfold relative flex max-h-[90svh] w-full max-w-2xl flex-col border-t border-[#7a6349] sm:max-h-[88svh] sm:overflow-hidden sm:border"
        style={{
          transform: dragY > 0 ? `translate3d(0, ${dragY}px, 0)` : undefined,
          transition: isDragging ? 'none' : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Hand-torn deckle edge lip on mobile bottom sheet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-5 z-20 h-6 overflow-hidden sm:hidden"
        >
          <Image
            src="/art/deckle-cotton.webp"
            alt=""
            width={1440}
            height={52}
            unoptimized
            className="block h-full w-full select-none object-cover object-top"
          />
        </div>

        {/* Archival Header Strip */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative flex flex-col border-b border-[#12212b]/14 px-5 pb-3 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-3.5"
        >
          <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#8a7357]/55 sm:hidden" />
          <div className="flex w-full items-center justify-between gap-3">
            <span className="tabular-nums text-xs font-bold tracking-[0.03em] text-[#7c491d]">
              {metaLine}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={ui.projects.close[lang]}
              className="inline-flex min-h-10 min-w-10 items-center justify-center text-[#12212b] transition-colors hover:text-[#8c4f1d] active:scale-95"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Archival Paper Folio Body */}
        <div
          ref={bodyRef}
          className="paper-copy-settle flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-7"
        >
          {folio.kind === 'project' && (
            <div>
              <div className="shadowbox-mat relative mx-auto max-w-lg p-2.5">
                <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85" />
                <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#b58446]/85" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 size-1.5 rounded-full bg-[#b58446]/85" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 size-1.5 rounded-full bg-[#b58446]/85" />
                <div className="shadowbox-window aspect-[10/7] w-full overflow-hidden">
                  <Image
                    src={PROJECT_ART_MAP[folio.project.id] ?? '/art/proj-nest-ui-2026.webp'}
                    alt={folio.project.title[lang]}
                    width={800}
                    height={560}
                    unoptimized
                    className="shadowbox-plate-enter h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2
                id="arch-folio-title"
                className="font-display mt-6 text-2xl font-bold leading-tight text-[#12212b] sm:text-3xl"
              >
                {folio.project.title[lang]}
              </h2>

              <p className="mt-2 text-sm font-semibold text-[#5a4632]">
                {ui.projects.role[lang]}:{' '}
                <span className="text-[#12212b]">{folio.project.role[lang]}</span>
              </p>

              <p className="mt-4 max-w-[64ch] text-[15.5px] leading-[1.7] text-[#1e3039]">
                {folio.project.summary[lang]}
              </p>

              {folio.project.facts.length > 0 && (
                <div className="mt-6 border-t border-[#12212b]/14 pt-5">
                  <h3 className="font-display text-sm font-bold text-[#3d4f58]">
                    {ui.projects.highlights[lang]}
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {folio.project.facts.map((fact, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-[15px] leading-relaxed text-[#1e3039]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#8c4f1d]"
                        />
                        <span>{fact[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {folio.project.tags.length > 0 && (
                <div className="mt-6 border-t border-[#12212b]/14 pt-5">
                  <h3 className="font-display text-sm font-bold text-[#3d4f58]">
                    {ui.projects.stack[lang]}
                  </h3>
                  <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-[#1e3039]">
                    {folio.project.tags.join(' · ')}
                  </p>
                </div>
              )}

              {folio.project.links.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-4 border-t border-[#12212b]/14 pt-5">
                  {folio.project.links.map((lk) => (
                    <a
                      key={lk.href}
                      href={lk.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 border-b-2 border-[#8c4f1d] pb-0.5 text-sm font-bold text-[#8c4f1d] hover:text-[#12212b]"
                    >
                      <span>{lk.label[lang]}</span>
                      <ExternalIcon className="size-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {(folio.kind === 'experience' || folio.kind === 'leadership') && (
            <div>
              <h2
                id="arch-folio-title"
                className="font-display text-2xl font-bold leading-tight text-[#12212b] sm:text-3xl"
              >
                {folio.role.title[lang]}
              </h2>

              <p className="tabular-nums mt-2 flex flex-wrap items-center gap-x-2 text-sm font-semibold text-[#5a4632]">
                <span className="text-[#8c4f1d]">
                  {typeof folio.role.org === 'string' ? folio.role.org : folio.role.org[lang]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{folio.role.period[lang]}</span>
                {folio.role.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="italic text-[#7a3f15]">{folio.role.badge[lang]}</span>
                  </>
                )}
                {folio.role.current && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#2f6148]">{ui.projects.now[lang]}</span>
                  </>
                )}
              </p>

              <p className="mt-5 max-w-[62ch] text-[16px] leading-[1.72] text-[#1e3039]">
                {folio.role.summary[lang]}
              </p>

              {folio.role.highlights.length > 0 && (
                <ul className="mt-5 space-y-2.5 border-t border-[#12212b]/14 pt-5">
                  {folio.role.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-[15px] leading-relaxed text-[#1e3039]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#8c4f1d]"
                      />
                      <span>{h[lang]}</span>
                    </li>
                  ))}
                </ul>
              )}

              {folio.role.tags && folio.role.tags.length > 0 && (
                <p className="mt-5 border-t border-[#12212b]/14 pt-4 text-sm font-medium text-[#3d4f58]">
                  {folio.role.tags.join(' · ')}
                </p>
              )}

              {folio.role.projectId && (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onOpenProject(folio.role.projectId!)}
                    className="group inline-flex min-h-11 items-center gap-2 border-b-2 border-[#8c4f1d] pb-0.5 text-sm font-bold text-[#8c4f1d] transition-colors hover:border-[#12212b] hover:text-[#12212b]"
                  >
                    <span>{ui.projects.related[lang]}</span>
                    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              )}
            </div>
          )}

          {folio.kind === 'awards' && (
            <div>
              <h2
                id="arch-folio-title"
                className="font-display text-2xl font-bold leading-tight text-[#12212b] sm:text-3xl"
              >
                {ui.leadership.awardsTab[lang]}
              </h2>
              <div className="mt-5 divide-y divide-[#12212b]/14 border-y border-[#12212b]/14">
                {journey.leadership.awards.map((award, idx) => (
                  <div
                    key={`${award.year}-${idx}`}
                    className="grid grid-cols-12 items-baseline gap-3 py-4"
                  >
                    <span className="font-display tabular-nums col-span-3 text-lg font-bold text-[#8c4f1d] sm:col-span-2">
                      {award.year}
                    </span>
                    <div className="col-span-9 sm:col-span-10">
                      <h3 className="font-display text-lg font-bold text-[#12212b]">
                        {award.title[lang]}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#3d4f58]">{award.detail[lang]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {folio.kind === 'about' && (
            <div>
              <h2
                id="arch-folio-title"
                className="font-display text-2xl font-bold leading-tight text-[#12212b] sm:text-3xl"
              >
                {journey.about.heading[lang]}
              </h2>
              <p className="font-display mt-3 text-lg font-medium leading-snug text-[#7c491d]">
                {journey.hero.line[lang]}
              </p>
              <div className="mt-5 space-y-4 border-t border-[#12212b]/14 pt-5 text-[15.5px] leading-[1.74] text-[#1e3039]">
                {journey.about.paragraphs.map((p, i) => (
                  <p key={i} className="max-w-[60ch]">
                    {p[lang]}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Project-only Bottom Navigation Strip */}
        {folio.kind === 'project' && prevProject && nextProject && (
          <div
            className="flex items-center justify-between gap-3 border-t border-[#12212b]/14 px-5 py-3 sm:px-8"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={() => onNavigateProject(prevProject!.id)}
              className="group inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#12212b] hover:text-[#8c4f1d]"
            >
              <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="max-w-[140px] truncate sm:max-w-[220px]">
                {prevProject.title[lang]}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateProject(nextProject!.id)}
              className="group inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#12212b] hover:text-[#8c4f1d]"
            >
              <span className="max-w-[140px] truncate sm:max-w-[220px]">
                {nextProject.title[lang]}
              </span>
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
