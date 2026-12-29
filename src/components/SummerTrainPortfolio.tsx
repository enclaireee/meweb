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
import {
  TrainWorld,
  type ActiveHotspotItem,
  type WorldFrameEvent,
} from '@/scene/TrainWorld';
import type { HotspotAction } from '@/scene/paperPrints';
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
  const [activeHotspots, setActiveHotspots] = useState<ActiveHotspotItem[]>([]);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hotspotElsRef = useRef<Map<string, HTMLElement>>(new Map());

  const jumpToStop = useCallback((idx: number, smooth = true) => {
    const stop = STOPS[Math.max(0, Math.min(STOPS.length - 1, idx))]!;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: stop.at * max,
      behavior: smooth && !reduced ? 'smooth' : 'instant',
    });
  }, []);

  // On direct project deep links (/[lang]/p/[id]), scroll immediately to the Sea Crossing gallery stop
  useEffect(() => {
    if (!initialProjectId) return;
    const raf = requestAnimationFrame(() => jumpToStop(3, false));
    return () => cancelAnimationFrame(raf);
  }, [initialProjectId, jumpToStop]);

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

  const handleHotspotsChange = useCallback((items: ActiveHotspotItem[]) => {
    setActiveHotspots(items);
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

  const handleHotspotAction = useCallback(
    (action: HotspotAction) => {
      switch (action.kind) {
        case 'jump':
          setForceInside(false);
          jumpToStop(action.stopIndex);
          break;
        case 'selectRole':
          setSelectedRoleIdx(action.roleIndex);
          break;
        case 'setGroup':
          setActiveGroup(action.group);
          break;
        case 'openProject': {
          const proj = getProject(action.projectId);
          if (proj) openProject(proj);
          break;
        }
        case 'copyEmail':
          copyEmail();
          break;
        case 'mailto':
          window.location.href = `mailto:${action.email}`;
          break;
        case 'downloadCv': {
          const a = document.createElement('a');
          a.href = action.href;
          a.download = 'CV_Muhammad_Fatih_Zamzami.pdf';
          document.body.appendChild(a);
          a.click();
          a.remove();
          break;
        }
        case 'external':
          window.open(action.href, '_blank', 'noopener,noreferrer');
          break;
      }
    },
    [jumpToStop, openProject, copyEmail],
  );

  const currentStop = STOPS[stopIndex]!;

  // Whisper-quiet tactile cotton paper tags matching the handcrafted paper diorama
  const tagClass =
    tone === 'day'
      ? 'bg-[#f7f1e3]/90 text-[#162230] border-[#162230]/18 shadow-[0_3px_10px_rgba(22,34,48,0.12)] hover:bg-[#fcf8ee] hover:border-[#c2462b]/50'
      : 'bg-[#f7f1e3]/92 text-[#162230] border-[#162230]/20 shadow-[0_4px_14px_rgba(8,14,28,0.34)] hover:bg-[#fffaf0] hover:border-[#c2462b]/60';

  const registerHotspotEl = (id: string) => (el: HTMLElement | null) => {
    if (el) hotspotElsRef.current.set(id, el);
    else hotspotElsRef.current.delete(id);
  };

  return (
    <div data-tone={tone} className="relative min-h-svh">
      {/* Live full-bleed continuous 3D Paper-Craft Diorama World (ALL portfolio content lives physically inside!) */}
      <TrainWorld
        lang={lang}
        selectedRoleIdx={selectedRoleIdx}
        activeGroup={activeGroup}
        copiedEmail={copiedEmail}
        forceInside={forceInside}
        externalHoveredId={hoveredHotspotId}
        onStateChange={handleStateChange}
        onHotspotsChange={handleHotspotsChange}
        onHotspotAction={handleHotspotAction}
        progressBarRef={progressBarRef}
        hotspotElsRef={hotspotElsRef}
      />

      {/* Subtle studio tabletop vignette framing the paper diorama without blocking clicks */}
      <div
        aria-hidden="true"
        className="paper-vignette pointer-events-none fixed inset-0 z-[5]"
      />

      {/* Native scroll runway (~760svh) — zero scroll hijacking */}
      <div aria-hidden="true" className="pointer-events-none relative z-0 h-[760svh]" />

      {/* Transparent 3D-projected interactive hotspots synced pixel-perfectly to the printed ink stamps on the active 3D paper board */}
      <div
        id="main-content"
        aria-label={currentStop.section[lang]}
        className="pointer-events-none fixed inset-0 z-20"
      >
        {activeHotspots.map((item) => {
          const commonClass =
            'pointer-events-auto fixed hidden cursor-pointer rounded-md bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]';
          const onEnter = () => setHoveredHotspotId(item.id);
          const onLeave = () =>
            setHoveredHotspotId((cur) => (cur === item.id ? null : cur));

          if (item.action.kind === 'mailto') {
            return (
              <a
                key={item.id}
                ref={registerHotspotEl(item.id)}
                href={`mailto:${item.action.email}`}
                aria-label={item.label}
                onPointerEnter={onEnter}
                onPointerLeave={onLeave}
                onFocus={onEnter}
                onBlur={onLeave}
                className={commonClass}
              />
            );
          }
          if (item.action.kind === 'downloadCv') {
            return (
              <a
                key={item.id}
                ref={registerHotspotEl(item.id)}
                href={item.action.href}
                download="CV_Muhammad_Fatih_Zamzami.pdf"
                aria-label={item.label}
                onPointerEnter={onEnter}
                onPointerLeave={onLeave}
                onFocus={onEnter}
                onBlur={onLeave}
                className={commonClass}
              />
            );
          }
          if (item.action.kind === 'external') {
            return (
              <a
                key={item.id}
                ref={registerHotspotEl(item.id)}
                href={item.action.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.label}
                onPointerEnter={onEnter}
                onPointerLeave={onLeave}
                onFocus={onEnter}
                onBlur={onLeave}
                className={commonClass}
              />
            );
          }
          return (
            <button
              key={item.id}
              ref={registerHotspotEl(item.id)}
              type="button"
              aria-label={item.label}
              onClick={() => handleHotspotAction(item.action)}
              onPointerEnter={onEnter}
              onPointerLeave={onLeave}
              onFocus={onEnter}
              onBlur={onLeave}
              className={commonClass}
            />
          );
        })}
      </div>

      {/* Whisper-quiet minimal cotton-paper ticket tags at top corners (zero SaaS navbar!) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-7 sm:pt-5">
        <a
          href="#main-content"
          className="sr-only pointer-events-auto rounded-sm bg-[#f7f1e3] px-3 py-2 text-sm font-medium text-[#162230] focus:not-sr-only focus-visible:outline-2 focus-visible:outline-[#c2462b]"
        >
          {ui.nav.skip[lang]}
        </a>

        <button
          type="button"
          onClick={() => {
            setForceInside(false);
            jumpToStop(0);
          }}
          className={`pointer-events-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] ${tagClass}`}
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#c2462b]"
          />
          <span className="font-editorial text-[0.98rem] font-medium tracking-tight">
            Fatih Zamzami
          </span>
          <span className="hidden text-xs tabular-nums text-[#5a5347] sm:inline">
            {currentStop.time} · {currentStop.place[lang]}
          </span>
        </button>

        <nav
          aria-label={ui.nav.label[lang]}
          className="pointer-events-auto flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setForceInside(false);
              jumpToStop(3);
            }}
            className={`inline-flex min-h-10 cursor-pointer items-center rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] sm:text-sm ${tagClass}`}
          >
            {ui.nav.work[lang]}
          </button>

          <a
            href={profile.contact.cv}
            download="CV_Muhammad_Fatih_Zamzami.pdf"
            className={`hidden min-h-10 items-center gap-1.5 rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] sm:inline-flex sm:text-sm ${tagClass}`}
          >
            <DownloadIcon className="size-3.5 text-[#c2462b]" />
            <span>{ui.nav.cv[lang]}</span>
          </a>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={ui.nav.language[lang]}
            className={`inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border px-2.5 text-xs font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] ${tagClass}`}
          >
            {lang === 'en' ? 'ID' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            aria-label={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            title={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            className={`inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] ${tagClass}`}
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
          {/* Stitched dashed railway route line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-1/2 h-[2px] -translate-y-1/2 bg-[#162230]/15"
          >
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-[#c2462b]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {STOPS.map((s, i) => {
            const active = i === stopIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setForceInside(false);
                  jumpToStop(i);
                }}
                aria-current={active ? 'location' : undefined}
                aria-label={`${s.place[lang]} — ${s.section[lang]}`}
                title={`${s.time} · ${s.place[lang]} (${s.section[lang]})`}
                className="group relative z-10 flex min-h-10 min-w-8 cursor-pointer flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b]"
              >
                <span
                  className={`block rounded-full border transition-all duration-200 ${
                    active
                      ? 'size-3 border-[#f7f1e3] bg-[#c2462b] ring-2 ring-[#c2462b]/35'
                      : 'size-2 border-[#f7f1e3] bg-[#162230]/55 group-hover:scale-125 group-hover:bg-[#c2462b]'
                  }`}
                />
                <span className="sr-only">{s.section[lang]}</span>
              </button>
            );
          })}
        </nav>

        {/* Camera POV toggle: step inside Seat 4A or step out to the diorama anytime */}
        <button
          type="button"
          onClick={() => setForceInside((v) => !v)}
          aria-pressed={forceInside || inCarriage}
          className={`pointer-events-auto inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2462b] sm:text-sm ${
            forceInside
              ? 'border-[#c2462b] bg-[#c2462b] text-[#faf5eb] shadow-md'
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
        <h1>{profile.name}</h1>
        <p>{journey.hero.subtitle[lang]}</p>
        <p>{journey.hero.line[lang]}</p>
        <section>
          <h2>{journey.about.heading[lang]}</h2>
          {journey.about.paragraphs.map((p, i) => (
            <p key={i}>{p[lang]}</p>
          ))}
        </section>
        <section>
          <h2>{journey.experience.heading[lang]}</h2>
          {journey.experience.roles.map((r, i) => (
            <article key={i}>
              <h3>{r.title[lang]}</h3>
              <p>
                {typeof r.org === 'string' ? r.org : r.org[lang]} — {r.period[lang]}
              </p>
              <p>{r.summary[lang]}</p>
            </article>
          ))}
        </section>
        <section>
          <h2>{journey.projectsSection.heading[lang]}</h2>
          {projects.map((p) => (
            <article key={p.id}>
              <h3>{p.title[lang]}</h3>
              <p>{p.summary[lang]}</p>
            </article>
          ))}
        </section>
        <section>
          <h2>{journey.leadership.heading[lang]}</h2>
          {journey.leadership.roles.map((r, i) => (
            <p key={i}>
              {r.title[lang]} — {typeof r.org === 'string' ? r.org : r.org[lang]} ({r.period[lang]}):{' '}
              {r.summary[lang]}
            </p>
          ))}
          {journey.leadership.awards.map((a, i) => (
            <p key={i}>
              {a.title[lang]} ({a.year}): {a.detail[lang]}
            </p>
          ))}
        </section>
        <section>
          <h2>{journey.skillsAndEducation.heading[lang]}</h2>
          <p>
            {journey.skillsAndEducation.education.degree[lang]} —{' '}
            {journey.skillsAndEducation.education.school} (
            {journey.skillsAndEducation.education.period[lang]})
          </p>
          {journey.skillsAndEducation.groups.map((g, i) => (
            <p key={i}>
              {g.label[lang]}: {typeof g.items === 'string' ? g.items : g.items[lang]}
            </p>
          ))}
        </section>
        <section>
          <h2>{journey.contact.heading[lang]}</h2>
          <p>{journey.contact.note[lang]}</p>
          <a href={`mailto:${profile.contact.email}`}>{profile.contact.email}</a>
        </section>
      </div>
    </div>
  );
}
