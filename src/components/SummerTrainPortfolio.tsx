'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import {
  ArrowDownIcon,
  ArrowRightIcon,
  CopyIcon,
  DownloadIcon,
  ExternalIcon,
  SoundIcon,
  WindowIcon,
} from './Icons';
import { ProjectDrawer } from './ProjectDrawer';

type SummerTrainPortfolioProps = {
  lang: Lang;
  initialProjectId?: string;
};

const GROUPS: ('all' | ProjectGroup)[] = ['all', 'web', 'data', 'hardware'];

export function SummerTrainPortfolio({ lang: initialLang, initialProjectId }: SummerTrainPortfolioProps) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [stopIndex, setStopIndex] = useState(() => (initialProjectId ? 3 : 0));
  const [tone, setTone] = useState<'day' | 'dusk' | 'night'>(() => (initialProjectId ? 'dusk' : 'day'));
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
    const stop = STOPS[Math.max(0, Math.min(STOPS.length - 1, idx))]!;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: stop.at * max,
      behavior: smooth && !reduced ? 'smooth' : 'instant',
    });
  }, []);

  // On direct project deep links (/[lang]/p/[id]), scroll immediately to the Sea Crossing stop
  useEffect(() => {
    if (!initialProjectId) return;
    const raf = requestAnimationFrame(() => jumpToStop(3, false));
    return () => cancelAnimationFrame(raf);
  }, [initialProjectId, jumpToStop]);

  // Sync browser back/forward navigation with the project sheet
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

  // Optional ambient sound: switches gently between coastal breeze outside & warm hum inside carriage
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
    audio.volume = 0.42;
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
    window.history.replaceState(null, '', nextPath + window.location.search + window.location.hash);
  };

  const openProject = (p: Project) => {
    setActiveProject(p);
    window.history.pushState(null, '', `/${lang}/p/${p.id}`);
  };

  const closeProject = () => {
    setActiveProject(null);
    if (window.location.pathname.includes('/p/')) {
      window.history.pushState(null, '', `/${lang}`);
    }
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.contact.email).then(
      () => {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2000);
      },
      () => {},
    );
  };

  const filteredProjects = useMemo(
    () => (activeGroup === 'all' ? projects : projects.filter((p) => p.group === activeGroup)),
    [activeGroup],
  );

  const isDark = tone !== 'day';
  const currentStop = STOPS[stopIndex]!;

  // Adaptive day -> dusk -> night readable surface palette
  const panelClass =
    tone === 'day'
      ? 'bg-[#faf5eb]/84 text-[#142230] border-[#142230]/12 shadow-[0_18px_50px_rgba(18,45,74,0.16)]'
      : tone === 'dusk'
        ? 'bg-[#171d2e]/78 text-[#f8f2e7] border-[#f8f2e7]/16 shadow-[0_20px_54px_rgba(10,12,24,0.34)]'
        : 'bg-[#0c1426]/82 text-[#f6efe4] border-[#f6efe4]/15 shadow-[0_20px_54px_rgba(4,8,18,0.45)]';

  const mutedText = tone === 'day' ? 'text-[#394b5c]' : 'text-[#d2d7e3]';
  const subtleBorder = tone === 'day' ? 'border-[#142230]/14' : 'border-[#f8f2e7]/16';
  const navPillClass =
    tone === 'day'
      ? 'bg-[#faf5eb]/80 text-[#142230] border-[#142230]/14 hover:bg-[#faf5eb]'
      : 'bg-[#0d1629]/72 text-[#f8f2e7] border-[#f8f2e7]/18 hover:bg-[#0d1629]/90';

  const activeRole = journey.experience.roles[selectedRoleIdx] ?? journey.experience.roles[0]!;

  return (
    <div data-tone={tone} className="relative min-h-svh">
      {/* Live full-bleed continuous 3D Summer Train world */}
      <TrainWorld
        forceInside={forceInside}
        onStateChange={handleStateChange}
        progressBarRef={progressBarRef}
      />

      {/* Native scroll runway (~760svh) — zero scroll hijacking */}
      <div aria-hidden="true" className="pointer-events-none relative z-0 h-[760svh]" />

      {/* Minimal persistent top navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <a
          href="#main-content"
          className="sr-only pointer-events-auto rounded-full bg-[#faf5eb] px-4 py-2 text-sm font-medium text-[#142230] focus:not-sr-only focus-visible:outline-2 focus-visible:outline-[#c85538]"
        >
          {ui.nav.skip[lang]}
        </a>

        <button
          type="button"
          onClick={() => jumpToStop(0)}
          className={`pointer-events-auto inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${navPillClass}`}
        >
          <span className="font-editorial text-base font-medium tracking-tight">Fatih Zamzami</span>
          <span className={`hidden text-xs tabular-nums sm:inline ${mutedText}`}>
            {currentStop.time} · {currentStop.place[lang]}
          </span>
        </button>

        <nav aria-label={ui.nav.label[lang]} className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => jumpToStop(3)}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${navPillClass}`}
          >
            {ui.nav.work[lang]}
          </button>

          <a
            href={profile.contact.cv}
            download="CV_Muhammad_Fatih_Zamzami.pdf"
            className={`hidden min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] sm:inline-flex ${navPillClass}`}
          >
            <DownloadIcon className="size-3.5" />
            <span>{ui.nav.cv[lang]}</span>
          </a>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={ui.nav.language[lang]}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border px-3 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${navPillClass}`}
          >
            {lang === 'en' ? 'ID' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            aria-label={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            title={soundOn ? ui.nav.soundOn[lang] : ui.nav.soundOff[lang]}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${navPillClass}`}
          >
            <SoundIcon on={soundOn} />
          </button>
        </nav>

        <audio ref={audioRef} loop preload="none" />
      </header>

      {/* Main viewport stage for stop-specific content (leaves ~65%+ of the 3D world open) */}
      <main
        id="main-content"
        className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-4 pt-20 pb-24 sm:justify-center sm:px-8 sm:pb-24"
      >
        {/* Stop 0: Departure — Hero floating directly in sunlit sky */}
        {stopIndex === 0 && (
          <section className="stop-panel pointer-events-auto max-w-2xl sm:mt-[-10vh]">
            <h1 className="font-editorial text-[clamp(2.65rem,6vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.025em] text-[#fdfbf5] [text-shadow:0_2px_28px_rgba(12,42,78,0.45)]">
              {profile.name}
            </h1>
            <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-[#f7fbff] [text-shadow:0_1px_14px_rgba(10,36,68,0.55)] sm:text-lg">
              {journey.hero.subtitle[lang]}
            </p>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#edf5fc] [text-shadow:0_1px_12px_rgba(10,36,68,0.55)] sm:text-base">
              {journey.hero.line[lang]}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => jumpToStop(1)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#faf5eb] px-5 text-sm font-medium text-[#142230] shadow-md transition-colors hover:bg-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <span>{ui.scrollCue[lang]}</span>
                <ArrowDownIcon className="scroll-float size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => jumpToStop(3)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#fdfbf5]/55 bg-[#123861]/35 px-5 text-sm font-medium text-[#fdfbf5] transition-colors hover:bg-[#123861]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <span>{ui.nav.work[lang]}</span>
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          </section>
        )}

        {/* Stop 1: The Coast — About */}
        {stopIndex === 1 && (
          <section className={`stop-panel pointer-events-auto max-w-lg rounded-2xl border p-6 sm:p-8 ${panelClass}`}>
            <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
              {journey.about.heading[lang]}
            </h2>
            <div className="mt-4 flex flex-col gap-3.5 text-[0.95rem] leading-relaxed sm:text-base">
              {journey.about.paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? '' : mutedText}>
                  {p[lang]}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Stop 2: The Viaduct (Inside the Sunlit Carriage!) — Experience */}
        {stopIndex === 2 && (
          <section className={`stop-panel pointer-events-auto max-w-xl rounded-2xl border p-5 sm:p-7 ${panelClass}`}>
            <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
              {journey.experience.heading[lang]}
            </h2>

            {/* Role selector tabs */}
            <div className={`mt-4 flex flex-wrap gap-1.5 border-b pb-3 ${subtleBorder}`} role="tablist">
              {journey.experience.roles.map((r, i) => {
                const selected = i === selectedRoleIdx;
                const tabLabels = [
                  lang === 'en' ? 'PGAS · SCADA' : 'PGAS · SCADA',
                  lang === 'en' ? 'Adv. Math TA' : 'Asdos Mattek 2',
                  lang === 'en' ? 'Comp. Thinking TA' : 'Asdos CT',
                  'EXERCISE FTUI',
                ];
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedRoleIdx(i)}
                    className={`min-h-10 cursor-pointer rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${
                      selected
                        ? isDark
                          ? 'bg-[#f4be66] text-[#142230]'
                          : 'bg-[#142230] text-[#faf5eb]'
                        : isDark
                          ? 'text-[#d8deea] hover:bg-[#f8f2e7]/10'
                          : 'text-[#394b5c] hover:bg-[#142230]/8'
                    }`}
                  >
                    {tabLabels[i] ?? (typeof r.org === 'string' ? r.org : r.org[lang])}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-editorial text-xl font-medium sm:text-2xl">
                  {activeRole.title[lang]}
                </h3>
                <span className={`text-xs font-medium tabular-nums ${mutedText}`}>
                  {activeRole.period[lang]}
                </span>
              </div>
              <p className={`mt-1 text-sm font-medium ${isDark ? 'text-[#f4be66]' : 'text-[#265341]'}`}>
                {typeof activeRole.org === 'string' ? activeRole.org : activeRole.org[lang]}
              </p>
              <p className="mt-3 text-sm leading-relaxed sm:text-[0.95rem]">
                {activeRole.summary[lang]}
              </p>
              {activeRole.projectId && (
                <button
                  type="button"
                  onClick={() => {
                    const proj = getProject(activeRole.projectId!);
                    if (proj) openProject(proj);
                  }}
                  className={`mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${
                    isDark ? 'text-[#f4be66] hover:text-[#fff5df]' : 'text-[#265341] hover:text-[#c85538]'
                  }`}
                >
                  <span>{ui.projects.related[lang]}</span>
                  <ArrowRightIcon className="size-3.5" />
                </button>
              )}
            </div>
          </section>
        )}

        {/* Stop 3: Sea Crossing (Sunset Mirror Water) — Projects */}
        {stopIndex === 3 && (
          <section className={`stop-panel pointer-events-auto max-w-xl rounded-2xl border p-5 sm:p-7 ${panelClass}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
                {journey.projectsSection.heading[lang]}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {GROUPS.map((g) => {
                  const on = activeGroup === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setActiveGroup(g)}
                      className={`min-h-9 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] ${
                        on
                          ? 'bg-[#f4be66] text-[#142230]'
                          : 'text-[#e2e5ef] hover:bg-[#f8f2e7]/12'
                      }`}
                    >
                      {g === 'all' ? ui.projects.all[lang] : ui.projects.groups[g][lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
              {journey.projectsSection.lead[lang]}
            </p>

            <ul className={`mt-4 flex max-h-[38svh] flex-col divide-y overflow-y-auto pr-1 ${subtleBorder} divide-[#f8f2e7]/12`}>
              {filteredProjects.map((p) => {
                const full = p.title[lang];
                const idx = full.indexOf(': ');
                const shortName = idx > 0 ? full.slice(0, idx) : full;
                const sub = idx > 0 ? full.slice(idx + 2) : '';
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => openProject(p)}
                      className="group flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-2.5 text-left transition-colors hover:text-[#f4be66] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f4be66]"
                    >
                      <span className="min-w-0">
                        <span className="font-editorial block text-lg font-medium leading-snug">
                          {shortName}
                        </span>
                        {sub && (
                          <span className="block truncate text-xs text-[#cfd5e2]">
                            {sub}
                          </span>
                        )}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-xs tabular-nums text-[#cfd5e2] group-hover:text-[#f4be66]">
                        <span className="hidden sm:inline">{p.period[lang]}</span>
                        <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Stop 4: Cedar Town (Blue Hour) — Leadership & Awards */}
        {stopIndex === 4 && (
          <section className={`stop-panel pointer-events-auto max-w-xl rounded-2xl border p-5 sm:p-7 ${panelClass}`}>
            <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
              {journey.leadership.heading[lang]}
            </h2>

            <div className="mt-4 grid max-h-[44svh] gap-5 overflow-y-auto pr-1 sm:grid-cols-[1.25fr_1fr]">
              <ul className="flex flex-col gap-3.5">
                {journey.leadership.roles.map((r, i) => (
                  <li key={i} className="border-b border-[#f8f2e7]/12 pb-3 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <span className="font-editorial text-base font-medium text-[#faf5eb]">
                        {r.title[lang]}
                      </span>
                      <span className="text-xs tabular-nums text-[#c7d0e0]">{r.period[lang]}</span>
                    </div>
                    <p className="text-xs font-medium text-[#f4be66]">
                      {typeof r.org === 'string' ? r.org : r.org[lang]}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#d7deeb]">{r.summary[lang]}</p>
                  </li>
                ))}
              </ul>

              <ul className="flex flex-col gap-3 border-t border-[#f8f2e7]/12 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                {journey.leadership.awards.map((a, i) => (
                  <li key={i}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-editorial text-base font-medium text-[#f4be66]">
                        {a.title[lang]}
                      </span>
                      <span className="text-xs tabular-nums text-[#c7d0e0]">{a.year}</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-[#d7deeb]">{a.detail[lang]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Stop 5: Twilight Ridge — Skills & Education */}
        {stopIndex === 5 && (
          <section className={`stop-panel pointer-events-auto max-w-xl rounded-2xl border p-5 sm:p-7 ${panelClass}`}>
            <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
              {journey.skillsAndEducation.heading[lang]}
            </h2>

            <div className="mt-4 border-b border-[#f8f2e7]/14 pb-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-editorial text-xl font-medium text-[#faf5eb]">
                  {journey.skillsAndEducation.education.degree[lang]}
                </h3>
                <span className="text-xs tabular-nums text-[#f4be66]">
                  {journey.skillsAndEducation.education.period[lang]}
                </span>
              </div>
              <p className="mt-0.5 text-sm font-medium text-[#dce2ee]">
                {journey.skillsAndEducation.education.school}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#c6cfdf]">
                {journey.skillsAndEducation.education.coursework[lang]}
              </p>
            </div>

            <dl className="mt-4 flex flex-col gap-3 text-sm">
              {journey.skillsAndEducation.groups.map((g, i) => (
                <div key={i} className="grid gap-1 sm:grid-cols-[9.5rem_1fr] sm:gap-3">
                  <dt className="font-medium text-[#f4be66]">{g.label[lang]}</dt>
                  <dd className="text-[#eef2f8]">
                    {typeof g.items === 'string' ? g.items : g.items[lang]}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Stop 6: Terminal Station — Contact */}
        {stopIndex === 6 && (
          <section className={`stop-panel pointer-events-auto max-w-lg rounded-2xl border p-6 sm:p-8 ${panelClass}`}>
            <h2 className="font-editorial text-3xl font-medium tracking-tight sm:text-4xl">
              {journey.contact.heading[lang]}
            </h2>
            <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
              {journey.contact.note[lang]}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-[#f8f2e7]/14 py-3.5">
              <a
                href={`mailto:${profile.contact.email}`}
                className="font-editorial text-lg font-medium text-[#faf5eb] underline decoration-[#f4be66]/70 underline-offset-4 transition-colors hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                {profile.contact.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#f8f2e7]/20 px-3.5 text-xs font-medium text-[#faf5eb] transition-colors hover:border-[#f4be66] hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <CopyIcon copied={copiedEmail} className="size-3.5" />
                <span aria-live="polite">
                  {copiedEmail ? ui.contact.copied[lang] : ui.contact.copy[lang]}
                </span>
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={profile.contact.cv}
                download="CV_Muhammad_Fatih_Zamzami.pdf"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4be66] px-5 text-sm font-medium text-[#142230] transition-colors hover:bg-[#faf5eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <DownloadIcon className="size-4" />
                <span>{ui.contact.cv[lang]}</span>
              </a>
              <a
                href={profile.contact.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#f8f2e7]/24 px-4 text-sm font-medium text-[#faf5eb] transition-colors hover:border-[#f4be66] hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <span>{ui.contact.github[lang]}</span>
                <ExternalIcon />
              </a>
              <a
                href={profile.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#f8f2e7]/24 px-4 text-sm font-medium text-[#faf5eb] transition-colors hover:border-[#f4be66] hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <span>{ui.contact.linkedin[lang]}</span>
                <ExternalIcon />
              </a>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-[#bfc8d8]">
              <span>{profile.location[lang]}</span>
              <button
                type="button"
                onClick={() => jumpToStop(0)}
                className="cursor-pointer underline underline-offset-4 transition-colors hover:text-[#f4be66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                {ui.contact.backToTop[lang]}
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Quiet bottom route rail + interactive Inside Carriage / Exterior View switch */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 px-4 pb-4 sm:px-8 sm:pb-6">
        <nav
          aria-label={ui.nav.routeLabel[lang]}
          className={`pointer-events-auto relative flex flex-1 max-w-2xl items-center justify-between rounded-full border px-3 py-1.5 sm:px-5 ${navPillClass}`}
        >
          {/* Thin live progress track */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-current opacity-20">
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-[#f4be66]"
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
                className="group relative z-10 flex min-h-11 min-w-9 cursor-pointer flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66]"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    active
                      ? 'size-3 bg-[#f4be66] ring-4 ring-[#f4be66]/30'
                      : 'size-2 bg-current opacity-45 group-hover:scale-125 group-hover:opacity-90'
                  }`}
                />
                <span className="sr-only">{s.section[lang]}</span>
              </button>
            );
          })}
        </nav>

        {/* Interactive Camera POV toggle: hop inside Seat 4A or step outside anytime */}
        <button
          type="button"
          onClick={() => setForceInside((v) => !v)}
          aria-pressed={forceInside || inCarriage}
          className={`pointer-events-auto inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4be66] sm:text-sm ${
            forceInside
              ? 'border-[#f4be66] bg-[#f4be66] text-[#142230]'
              : navPillClass
          }`}
        >
          <WindowIcon inside={forceInside || inCarriage} className="size-4" />
          <span className="hidden sm:inline">
            {forceInside || inCarriage ? ui.cameraModes.inside[lang] : ui.cameraModes.outside[lang]}
          </span>
        </button>
      </footer>

      {/* Slide-over Project Sheet */}
      <ProjectDrawer
        project={activeProject}
        lang={lang}
        onClose={closeProject}
        onSelect={openProject}
      />

      {/* Screen-reader / crawler complete linear summary */}
      <div className="sr-only">
        <h2>{profile.name}</h2>
        <p>{profile.bio[lang]}</p>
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
