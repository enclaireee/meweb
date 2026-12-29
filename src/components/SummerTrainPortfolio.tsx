'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getProject,
  journey,
  profile,
  projects,
  STOPS,
  ui,
  type Lang,
  type Project,
  type ProjectGroup,
} from '@/content';
import { TrainWorld, type WorldFrameEvent } from '@/scene/TrainWorld';
import { DownloadIcon, SoundIcon, WindowIcon } from './Icons';
import { ProjectDrawer } from './ProjectDrawer';

type SummerTrainPortfolioProps = {
  lang: Lang;
  initialProjectId?: string;
};

export function SummerTrainPortfolio({
  lang: initialLang,
  initialProjectId,
}: SummerTrainPortfolioProps) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [stopIndex, setStopIndex] = useState(() => (initialProjectId ? 3 : 0));
  const [tone, setTone] = useState<'day' | 'dusk' | 'night'>(() =>
    initialProjectId ? 'dusk' : 'day',
  );
  const [inCarriage, setInCarriage] = useState(false);
  const [forceInside, setForceInside] = useState(false);
  const [activeGroup, setActiveGroup] = useState<'all' | ProjectGroup>('all');
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [activeProject, setActiveProject] = useState<Project | null>(() =>
    initialProjectId ? getProject(initialProjectId) ?? null : null,
  );
  const [soundOn, setSoundOn] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const jumpToStop = useCallback((idx: number, smooth = true) => {
    const clamped = Math.max(0, Math.min(STOPS.length - 1, idx));
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.round(STOPS[clamped]!.at * max);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setForceInside(false);
    window.scrollTo({
      top: targetY,
      behavior: smooth && !reduced ? 'smooth' : 'instant',
    });
  }, []);

  // On direct project deep links (/[lang]/p/[id]), scroll immediately to the Sea Crossing gallery stop
  useEffect(() => {
    if (!initialProjectId) return;
    const raf = requestAnimationFrame(() => jumpToStop(3, false));
    return () => cancelAnimationFrame(raf);
  }, [initialProjectId, jumpToStop]);

  // Gentle magnetic settle assist: guarantees scrolling always settles dead-center on a stop's text showcase
  // even when dragging the scrollbar manually or in browsers with loose scroll-snap timing.
  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const vh = window.innerHeight;
        if (vh <= 0) return;
        const max = Math.max(1, document.documentElement.scrollHeight - vh);
        const t = Math.max(0, Math.min(1, window.scrollY / max));
        const nearestIdx = Math.round(t * (STOPS.length - 1));
        const idealY = Math.round(STOPS[nearestIdx]!.at * max);
        if (Math.abs(window.scrollY - idealY) > 6) {
          window.scrollTo({ top: idealY, behavior: 'smooth' });
        }
      }, 220);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Sync browser back/forward navigation with the unfolding project folio
  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/(en|id)\/p\/([^/]+)/);
      if (m) {
        setLang(m[1] as Lang);
        setActiveProject(getProject(m[2]!) ?? null);
      } else {
        setActiveProject(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Optional ambient sound: cross-switches gently between coastal breeze outside & warm hum inside carriage
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!soundOn) {
      audio.pause();
      return;
    }
    const desired = inCarriage ? '/audio/inside.mp3' : '/audio/outside.mp3';
    if (!audio.src.endsWith(desired)) {
      audio.src = desired;
    }
    audio.volume = 0.4;
    audio.play().catch(() => {});
  }, [soundOn, inCarriage]);

  const handleStateChange = useCallback((ev: WorldFrameEvent) => {
    setStopIndex(ev.stopIndex);
    setTone(ev.tone);
    setInCarriage(ev.inCarriage);
  }, []);

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'id' : 'en';
    setLang(next);
    document.documentElement.lang = next;
    const nextPath = window.location.pathname.replace(/^\/(en|id)(?=\/|$)/, `/${next}`);
    window.history.replaceState(
      null,
      '',
      nextPath + window.location.search + window.location.hash,
    );
  };

  const openProject = useCallback(
    (p: Project) => {
      setActiveProject(p);
      window.history.pushState(null, '', `/${lang}/p/${p.id}`);
    },
    [lang],
  );

  const closeProject = useCallback(() => {
    setActiveProject(null);
    if (window.location.pathname.includes('/p/')) {
      window.history.pushState(null, '', `/${lang}`);
    }
  }, [lang]);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(profile.contact.email).then(
      () => {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2200);
      },
      () => {},
    );
  }, []);

  const currentStop = STOPS[stopIndex]!;

  // Whisper-quiet tactile cotton paper corner tags matching the handcrafted paper diorama
  const tagClass =
    tone === 'day'
      ? 'bg-[#f8f2e4]/92 text-[#0f1924] border-[#0f1924]/20 shadow-[0_3px_12px_rgba(15,25,36,0.14)] hover:bg-[#fffbf2] hover:border-[#b83c22]/60'
      : 'bg-[#f8f2e4]/94 text-[#0f1924] border-[#0f1924]/22 shadow-[0_4px_16px_rgba(6,12,24,0.38)] hover:bg-[#fffbf2] hover:border-[#b83c22]/65';

  return (
    <div data-tone={tone} className="relative min-h-svh">
      {/* Live full-bleed continuous 3D Paper-Craft Diorama World + Retina CSS3D Diegetic Boards */}
      <TrainWorld
        lang={lang}
        selectedRoleIdx={selectedRoleIdx}
        activeGroup={activeGroup}
        copiedEmail={copiedEmail}
        forceInside={forceInside}
        onJumpStop={jumpToStop}
        onSelectRole={setSelectedRoleIdx}
        onSetGroup={setActiveGroup}
        onOpenProject={openProject}
        onCopyEmail={copyEmail}
        onStateChange={handleStateChange}
        progressBarRef={progressBarRef}
      />

      {/* Subtle studio tabletop vignette framing the paper diorama without blocking clicks */}
      <div
        aria-hidden="true"
        className="paper-vignette pointer-events-none fixed inset-0 z-[5]"
      />

      {/* Exact 7-chapter native CSS scroll-snap runway (each stop settles dead-center at i/6!) */}
      <div aria-hidden="true" className="pointer-events-none relative z-0">
        {STOPS.map((stop) => (
          <div
            key={stop.id}
            data-stop={stop.id}
            className="h-svh w-full snap-start snap-always"
          />
        ))}
      </div>

      {/* Whisper-quiet minimal cotton-paper ticket tags at top corners */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-7 sm:pt-5">
        <a
          href="#main-content"
          className="sr-only pointer-events-auto rounded-sm bg-[#f8f2e4] px-3 py-2 text-sm font-medium text-[#0f1924] focus:not-sr-only focus-visible:outline-2 focus-visible:outline-[#b83c22]"
        >
          {ui.nav.skip[lang]}
        </a>

        <button
          type="button"
          onClick={() => jumpToStop(0)}
          className={`pointer-events-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] ${tagClass}`}
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-[#b83c22]" />
          <span className="font-editorial text-[0.98rem] font-medium tracking-tight">
            Fatih Zamzami
          </span>
          <span className="hidden text-xs tabular-nums text-[#4a4337] sm:inline">
            {currentStop.time} · {currentStop.place[lang]}
          </span>
        </button>

        <nav
          aria-label={ui.nav.label[lang]}
          className="pointer-events-auto flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => jumpToStop(3)}
            className={`inline-flex min-h-10 cursor-pointer items-center rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] sm:text-sm ${tagClass}`}
          >
            {ui.nav.work[lang]}
          </button>

          <a
            href={profile.contact.cv}
            download="CV_Muhammad_Fatih_Zamzami.pdf"
            className={`hidden min-h-10 items-center gap-1.5 rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] sm:inline-flex sm:text-sm ${tagClass}`}
          >
            <DownloadIcon className="size-3.5 text-[#b83c22]" />
            <span>{ui.nav.cv[lang]}</span>
          </a>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={ui.nav.language[lang]}
            className={`inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border px-2.5 text-xs font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] ${tagClass}`}
          >
            {lang === 'en' ? 'ID' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            aria-label={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            title={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            className={`inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] ${tagClass}`}
          >
            <SoundIcon on={soundOn} />
          </button>
        </nav>

        <audio ref={audioRef} loop preload="none" />
      </header>

      {/* Razor-thin stitched cotton-paper route strip + Seat 4A interior POV switch */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2.5 px-4 pb-3.5 sm:px-7 sm:pb-5">
        <nav
          aria-label={ui.nav.routeLabel[lang]}
          className={`pointer-events-auto relative flex flex-1 max-w-xl items-center justify-between rounded-sm border px-3 py-1 sm:px-5 ${tagClass}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-1/2 h-[2px] -translate-y-1/2 bg-[#0f1924]/15"
          >
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-[#b83c22]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {STOPS.map((s, i) => {
            const active = i === stopIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpToStop(i)}
                aria-current={active ? 'location' : undefined}
                aria-label={`${s.place[lang]} — ${s.section[lang]}`}
                title={`${s.time} · ${s.place[lang]} (${s.section[lang]})`}
                className="group relative z-10 flex min-h-10 min-w-8 cursor-pointer flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22]"
              >
                <span
                  className={`block rounded-full border transition-all duration-200 ${
                    active
                      ? 'size-3 border-[#f8f2e4] bg-[#b83c22] ring-2 ring-[#b83c22]/35'
                      : 'size-2 border-[#f8f2e4] bg-[#0f1924]/55 group-hover:scale-125 group-hover:bg-[#b83c22]'
                  }`}
                />
                <span className="sr-only">{s.section[lang]}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setForceInside((v) => !v)}
          aria-pressed={forceInside || inCarriage}
          className={`pointer-events-auto inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22] sm:text-sm ${
            forceInside
              ? 'border-[#b83c22] bg-[#b83c22] text-[#faf5eb] shadow-md'
              : tagClass
          }`}
        >
          <WindowIcon inside={forceInside || inCarriage} className="size-4" />
          <span className="hidden sm:inline">
            {forceInside || inCarriage
              ? ui.cameraModes.inside[lang]
              : ui.cameraModes.outside[lang]}
          </span>
        </button>
      </footer>

      {/* Tactile Unfolding Archival Cotton-Paper Project Folio */}
      <ProjectDrawer
        project={activeProject}
        lang={lang}
        onClose={closeProject}
        onSelect={openProject}
      />

      {/* Full semantic HTML portfolio outline for screen readers & search crawlers */}
      <div className="sr-only">
        <h2>{profile.name}</h2>
        <p>{journey.hero.subtitle[lang]}</p>
        <p>{journey.hero.line[lang]}</p>
        {projects.map((p) => (
          <article key={p.id}>
            <h3>{p.title[lang]}</h3>
            <p>{p.summary[lang]}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
