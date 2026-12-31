'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ui, type Lang, type Project } from '@/content';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, ExternalIcon } from './Icons';
import { ORDERED_PROJECTS, PROJECT_ART } from './WorkDioramaStage';

/**
 * Unfolding archival cotton-paper Project Dossier sheet.
 *
 * - Mobile (`< 640px`): native-feeling bottom sheet crowned with a hand-torn
 *   cotton deckle lip, interactive drag handle (swipe down to close), horizontal
 *   touch swipe on the shadowbox plate to browse adjacent projects, and
 *   safe-area-aware bottom thumb bar.
 * - Tablet / Desktop (`>= 640px`): centered archival cotton monograph dialog
 *   with Escape-to-close and Left/Right arrow keyboard navigation.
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
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ y: number; active: boolean }>({ y: 0, active: false });
  const plateSwipeRef = useRef<{ x: number; y: number } | null>(null);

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

  // Reset scroll top & drag state cleanly when switching projects
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [project?.id]);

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

  const handleHeaderTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    dragStartRef.current = { y: touch.clientY, active: true };
    setIsDragging(true);
  };

  const handleHeaderTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dy = Math.max(0, touch.clientY - dragStartRef.current.y);
    setDragY(dy);
  };

  const handleHeaderTouchEnd = () => {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    setIsDragging(false);
    if (dragY > 88) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  const handlePlateTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    plateSwipeRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handlePlateTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = plateSwipeRef.current;
    plateSwipeRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) onNavigate(nextProject.id);
      else onNavigate(prevProject.id);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      className="paper-dossier-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#0d1820]/82 p-0 sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="paper-surface-cream paper-dossier-unfold relative flex max-h-[91svh] w-full max-w-3xl flex-col border-t border-[#6a5741] sm:max-h-[92svh] sm:overflow-hidden sm:border"
        style={{
          transform: dragY > 0 ? `translate3d(0, ${dragY}px, 0)` : undefined,
          transition: isDragging ? 'none' : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Mobile-only hand-torn deckle top lip crowning the bottom sheet */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-[9px] z-20 h-[10px] select-none sm:hidden"
        >
          <div className="paper-surface-cream header-deckle-lip h-full w-full rotate-180" />
        </div>

        {/* Quiet archival header strip + touch swipe-down handle on mobile */}
        <div
          onTouchStart={handleHeaderTouchStart}
          onTouchMove={handleHeaderTouchMove}
          onTouchEnd={handleHeaderTouchEnd}
          className="relative flex flex-col border-b border-[#12212b]/15 px-5 pb-3 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-3.5"
        >
          {/* Tactile drag pill indicator for mobile bottom sheet */}
          <div aria-hidden className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#8a7357]/55 sm:hidden" />

          <div className="flex w-full items-center justify-between gap-3">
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
              className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#12212b] transition-colors hover:text-[#8c5220] active:scale-95"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </div>

        {/* Scrollable archival cotton monograph body */}
        <div
          ref={bodyRef}
          key={project.id}
          className="paper-copy-settle flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-8"
        >
          <div
            onTouchStart={handlePlateTouchStart}
            onTouchEnd={handlePlateTouchEnd}
            className="shadowbox-mat relative mx-auto max-w-xl p-2 sm:p-3"
          >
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

          <div className="mt-6 sm:mt-7">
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
              <div className="mt-6 border-t border-[#12212b]/14 pt-5 sm:mt-7 sm:pt-6">
                <h3 className="font-display text-sm font-bold tracking-[0.03em] text-[#3d4f58]">
                  {ui.projects.highlights[lang]}
                </h3>
                <ul className="mt-3 space-y-2.5">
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
              <div className="mt-6 border-t border-[#12212b]/14 pt-5 sm:mt-7">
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

        {/* Sticky Thumb-Friendly Prev / Next navigation footer with safe-area bottom inset */}
        <div
          className="flex items-center justify-between gap-2 border-t border-[#12212b]/15 bg-[#f3ebd9]/95 px-4 pt-2.5 sm:px-8 sm:py-3.5"
          style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => onNavigate(prevProject.id)}
            className="inline-flex min-h-11 items-center gap-2 px-1.5 text-xs font-bold text-[#12212b] transition-colors hover:text-[#8c5220] active:scale-95 sm:text-sm"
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
            className="inline-flex min-h-11 items-center gap-2 px-1.5 text-xs font-bold text-[#12212b] transition-colors hover:text-[#8c5220] active:scale-95 sm:text-sm"
          >
            <span>{ui.projects.next[lang]}</span>
            <ArrowRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
